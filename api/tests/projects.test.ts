/**
 * Tests de la route GET /api/projects. La base est simulée : aucune requête SQL réelle.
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
const { projectsDatamapper } = await import('../src/dataMappers/projects.datamapper.js');

const projects = [
  { id: 1, title: 'Faux plafond', service: 'Faux plafonds', imagePublicId: 'realisations/faux-plafond', imageAlt: 'Faux plafond posé' },
  { id: 2, title: 'Isolation', service: 'Isolation', imagePublicId: 'realisations/isolation', imageAlt: 'Combles isolés' },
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

describe('GET /api/projects', () => {
  it('renvoie les réalisations dans l’ordre de la base', async () => {
    mock.method(projectsDatamapper, 'findAll', async () => projects);
    const response = await fetch(`${baseUrl}/api/projects`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), projects);
    assert.equal(response.headers.get('cache-control'), 'public, max-age=300');
  });

  it('renvoie une liste vide sans base configurée', async () => {
    const response = await fetch(`${baseUrl}/api/projects`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), []);
  });

  it('répond 500 sans détail interne quand la base échoue', async () => {
    mock.method(projectsDatamapper, 'findAll', async () => {
      throw new Error('connexion refusée');
    });
    mock.method(console, 'error', () => {});
    const response = await fetch(`${baseUrl}/api/projects`);
    assert.equal(response.status, 500);
    const { error } = await response.json();
    assert.doesNotMatch(error, /connexion refusée/);
  });
});
