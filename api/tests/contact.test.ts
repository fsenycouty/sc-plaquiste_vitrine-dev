/**
 * Tests de la route POST /api/contact (sans clé Brevo : aucun e-mail réel n'est envoyé).
 * Couvre la chaîne index.router → contact.router → validation Zod → contrôleur.
 */
import { after, afterEach, before, beforeEach, describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

process.env.NODE_ENV = 'test';
process.env.CORS_ORIGIN = 'http://localhost:3000';
// Jamais de vraie base pendant les tests (dotenv ne remplace pas une variable déjà définie).
process.env.DATABASE_URL = '';
process.env.BREVO_API_KEY = '';

const { app } = await import('../src/app.js');
const { buildContactEmail } = await import('../src/services/mail.service.js');
const { config } = await import('../src/config.js');

const validRequest = {
  fullName: 'Jean Dupont',
  phone: '06 12 34 56 78',
  email: 'jean.dupont@example.com',
  service: 'Isolation',
  message: 'Bonjour, je souhaite isoler les combles de ma maison.',
};

let server: Server;
let baseUrl: string;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(() => {
  server.close();
});

/** Envoie une demande au formulaire de contact. */
function postContact(body: unknown) {
  return fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

describe('POST /api/contact', () => {
  it('accepte une demande valide', async () => {
    const response = await postContact(validRequest);
    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), { message: 'Demande envoyée.' });
  });

  it('refuse une demande incomplète avec des messages en français', async () => {
    const { message: _message, ...withoutMessage } = validRequest;
    const response = await postContact({ ...withoutMessage, email: 'pas-un-email' });
    assert.equal(response.status, 400);
    const { error } = await response.json();
    assert.match(error, /e-mail n’est pas valide/);
    assert.match(error, /message est obligatoire/);
  });

  it('refuse une prestation inconnue', async () => {
    const response = await postContact({ ...validRequest, service: 'Piscine' });
    assert.equal(response.status, 400);
  });

  it('répond comme un succès quand le champ piège est rempli', async () => {
    const response = await postContact({ ...validRequest, website: 'http://spam.example' });
    assert.equal(response.status, 201);
  });

  it('retire les espaces autour des champs avant validation', async () => {
    const response = await postContact({ ...validRequest, fullName: '   ' });
    assert.equal(response.status, 400);
    assert.match((await response.json()).error, /au moins 2 caractères/);
  });

  it('refuse un JSON invalide', async () => {
    const response = await postContact('{"fullName":');
    assert.equal(response.status, 400);
  });

  it('autorise l’origine du site par CORS', async () => {
    const response = await fetch(`${baseUrl}/api/contact`, {
      method: 'OPTIONS',
      headers: { Origin: 'http://localhost:3000', 'Access-Control-Request-Method': 'POST' },
    });
    assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:3000');
  });
});

describe('Envoi par Brevo', () => {
  const mailConfig = { brevoApiKey: 'xkeysib-test', from: 'site@example.com', fromName: 'Site SC Plaquiste', to: 'artisan@example.com' };
  const realFetch = globalThis.fetch;

  /** Simule uniquement les appels à Brevo ; les appels au serveur de test passent. */
  function mockBrevo(handler: (init?: RequestInit) => Promise<Response>) {
    mock.method(globalThis, 'fetch', (input: string | URL | Request, init?: RequestInit) =>
      String(input).startsWith('https://api.brevo.com/') ? handler(init) : realFetch(input, init),
    );
  }

  beforeEach(() => {
    config.mail = { ...mailConfig };
  });

  afterEach(() => {
    mock.restoreAll();
    config.mail = null;
  });

  it('envoie la demande à l’artisan, avec « Répondre » vers le visiteur', async () => {
    let sent: { headers: Record<string, string>; body: Record<string, unknown> } | undefined;
    mockBrevo(async (init) => {
      sent = { headers: init?.headers as Record<string, string>, body: JSON.parse(String(init?.body)) };
      return Response.json({ messageId: '<test@brevo>' }, { status: 201 });
    });

    const response = await postContact(validRequest);
    assert.equal(response.status, 201);
    assert.equal(sent?.headers['api-key'], 'xkeysib-test');
    assert.deepEqual(sent?.body.sender, { email: 'site@example.com', name: 'Site SC Plaquiste' });
    assert.deepEqual(sent?.body.to, [{ email: 'artisan@example.com' }]);
    assert.deepEqual(sent?.body.replyTo, { email: validRequest.email, name: validRequest.fullName });
    assert.match(String(sent?.body.subject), /Demande de devis/);
  });

  it('répond 503 avec un message utile quand Brevo refuse l’envoi', async () => {
    mockBrevo(async () => Response.json({ code: 'unauthorized', message: 'Key not found' }, { status: 401 }));
    mock.method(console, 'error', () => {});

    const response = await postContact(validRequest);
    assert.equal(response.status, 503);
    const { error } = await response.json();
    assert.match(error, /n'a pas pu être envoyée/);
    assert.doesNotMatch(error, /Key not found/);
  });

  it('répond 503 quand Brevo est injoignable', async () => {
    mockBrevo(async () => {
      throw new TypeError('fetch failed');
    });
    mock.method(console, 'error', () => {});

    const response = await postContact(validRequest);
    assert.equal(response.status, 503);
  });
});

describe('buildContactEmail', () => {
  it('échappe le HTML saisi par le visiteur', () => {
    const { html } = buildContactEmail({ ...validRequest, service: 'Isolation', message: '<script>alert(1)</script>' });
    assert.ok(!html.includes('<script>'));
    assert.ok(html.includes('&lt;script&gt;'));
  });
});

describe('Routes inconnues', () => {
  it('répond 404 en JSON', async () => {
    const response = await fetch(`${baseUrl}/api/inconnue`);
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { error: 'Ressource introuvable.' });
  });
});
