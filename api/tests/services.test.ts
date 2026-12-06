/**
 * Tests de la route GET /api/services. La base est simulée : aucune requête SQL réelle.
 */
import { after, before, beforeEach, describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

process.env.NODE_ENV = 'test';
process.env.CORS_ORIGIN = 'http://localhost:3000';
// Jamais de vraie base pendant les tests (dotenv ne remplace pas une variable déjà définie).
process.env.DATABASE_URL = '';

const { app } = await import('../src/app.js');
const { servicesDatamapper } = await import('../src/dataMappers/services.datamapper.js');

const services = [
  { id: 1, title: 'Faux plafonds', description: 'Pose de **faux plafonds**.', imagePublicId: 'faux-plafond', imageAlt: 'Faux plafond posé' },
  { id: 2, title: 'Ratissage', description: 'Lissage des murs.', imagePublicId: null, imageAlt: null },
];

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

beforeEach(() => {
  mock.restoreAll();
});

describe('GET /api/services', () => {
  it('renvoie les prestations dans l’ordre de la base', async () => {
    mock.method(servicesDatamapper, 'findAll', async () => services);
    const response = await fetch(`${baseUrl}/api/services`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), services);
    assert.equal(response.headers.get('cache-control'), 'public, max-age=300');
  });

  it('renvoie une liste vide sans base configurée', async () => {
    const response = await fetch(`${baseUrl}/api/services`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), []);
  });

  it('répond 500 sans détail interne quand la base échoue', async () => {
    mock.method(servicesDatamapper, 'findAll', async () => {
      throw new Error('connexion refusée');
    });
    mock.method(console, 'error', () => {});
    const response = await fetch(`${baseUrl}/api/services`);
    assert.equal(response.status, 500);
    const { error } = await response.json();
    assert.doesNotMatch(error, /connexion refusée/);
  });
});
