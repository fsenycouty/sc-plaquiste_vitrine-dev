/**
 * Tests de la route GET /api/reviews. Les appels à Google Places sont simulés :
 * aucun appel réel (ni facturé) n'est fait.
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
const { clearReviewsCache } = await import('../src/services/google-reviews.service.js');
const { reviewsDatamapper } = await import('../src/dataMappers/reviews.datamapper.js');
const { config } = await import('../src/config.js');

const googlePlace = {
  rating: 4.8,
  userRatingCount: 12,
  googleMapsUri: 'https://maps.google.com/?cid=123',
  reviews: [
    {
      rating: 5,
      relativePublishTimeDescription: 'il y a 2 mois',
      publishTime: '2026-10-01T10:00:00Z',
      text: { text: 'Travail soigné et chantier propre.' },
      authorAttribution: {
        displayName: 'Marie L.',
        uri: 'https://www.google.com/maps/contrib/1',
        photoUri: 'https://lh3.googleusercontent.com/a/photo',
      },
      googleMapsUri: 'https://www.google.com/maps/reviews/1',
    },
    { rating: 4, authorAttribution: { displayName: 'Sans texte' } },
  ],
};

const realFetch = globalThis.fetch;
let googleCalls = 0;
let googleResponse: () => Response;

let server: Server;
let baseUrl: string;

before(async () => {
  // Intercepte uniquement les appels vers Google ; les appels au serveur de test passent.
  globalThis.fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url.startsWith('https://places.googleapis.com/')) {
      googleCalls += 1;
      return googleResponse();
    }
    return realFetch(input, init);
  };

  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(() => {
  globalThis.fetch = realFetch;
  server.close();
});

beforeEach(() => {
  mock.restoreAll();
  clearReviewsCache();
  googleCalls = 0;
  config.google.apiKey = 'test-key';
  config.google.placeId = 'test-place';
  googleResponse = () => Response.json(googlePlace);
});

describe('GET /api/reviews', () => {
  it('renvoie la note, le nombre d’avis et tous les avis, même sans commentaire', async () => {
    const response = await fetch(`${baseUrl}/api/reviews`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.rating, 4.8);
    assert.equal(body.totalReviews, 12);
    assert.equal(body.reviews.length, 2);
    assert.equal(body.reviews[1].author, 'Sans texte');
    assert.equal(body.reviews[1].text, '');
    assert.deepEqual(body.reviews[0], {
      author: 'Marie L.',
      authorUrl: 'https://www.google.com/maps/contrib/1',
      authorPhotoUrl: 'https://lh3.googleusercontent.com/a/photo',
      rating: 5,
      text: 'Travail soigné et chantier propre.',
      relativeTime: 'il y a 2 mois',
      publishedAt: '2026-10-01T10:00:00Z',
      reviewUrl: 'https://www.google.com/maps/reviews/1',
    });
  });

  it('garde tous les avis, du plus récent au plus ancien, avec le texte original du client', async () => {
    const review = (day: number) => ({
      rating: 5,
      publishTime: `2026-0${day}-01T10:00:00Z`,
      text: { text: `Traduction ${day}` },
      originalText: { text: `Avis ${day}` },
      authorAttribution: { displayName: `Client ${day}` },
    });
    googleResponse = () => Response.json({ ...googlePlace, reviews: [review(2), review(5), review(1), review(4), review(3)] });
    const body = await (await fetch(`${baseUrl}/api/reviews`)).json();
    assert.deepEqual(body.reviews.map((r: { text: string }) => r.text), ['Avis 5', 'Avis 4', 'Avis 3', 'Avis 2', 'Avis 1']);
  });

  it('place les avis sans commentaire après les avis commentés', async () => {
    googleResponse = () =>
      Response.json({
        ...googlePlace,
        reviews: [
          { rating: 5, publishTime: '2026-11-01T10:00:00Z', authorAttribution: { displayName: 'Récent sans texte' } },
          { rating: 5, publishTime: '2026-01-01T10:00:00Z', text: { text: 'Ancien avec texte' }, authorAttribution: { displayName: 'Ancien' } },
        ],
      });
    const body = await (await fetch(`${baseUrl}/api/reviews`)).json();
    assert.deepEqual(body.reviews.map((r: { author: string }) => r.author), ['Ancien', 'Récent sans texte']);
  });

  it('met les avis en cache pour ne pas rappeler Google à chaque visite', async () => {
    await fetch(`${baseUrl}/api/reviews`);
    await fetch(`${baseUrl}/api/reviews`);
    assert.equal(googleCalls, 1);
  });

  it('renvoie la dernière réponse connue si Google échoue ensuite', async () => {
    await fetch(`${baseUrl}/api/reviews`);
    // Fait expirer le cache sans le vider, puis simule une panne de Google.
    const realNow = Date.now;
    Date.now = () => realNow() + 25 * 60 * 60 * 1000;
    googleResponse = () => new Response('erreur', { status: 500 });
    try {
      const response = await fetch(`${baseUrl}/api/reviews`);
      assert.equal(response.status, 200);
      assert.equal((await response.json()).rating, 4.8);
    } finally {
      Date.now = realNow;
    }
  });

  it('répond 503 quand Google échoue sans réponse en cache', async () => {
    googleResponse = () => new Response('erreur', { status: 403 });
    const response = await fetch(`${baseUrl}/api/reviews`);
    assert.equal(response.status, 503);
  });

  it('répond 503 quand la clé ou l’identifiant de la fiche manquent', async () => {
    config.google.apiKey = undefined;
    const response = await fetch(`${baseUrl}/api/reviews`);
    assert.equal(response.status, 503);
    assert.equal(googleCalls, 0);
  });

  it('rejette une réponse Google au format inattendu', async () => {
    googleResponse = () => Response.json({ rating: 'excellent' });
    const response = await fetch(`${baseUrl}/api/reviews`);
    assert.equal(response.status, 503);
  });
});

describe('Avis enregistrés en base', () => {
  const stored = {
    rating: 4.5,
    totalReviews: 8,
    googleMapsUrl: 'https://maps.google.com/?cid=9',
    reviews: [],
  };

  it('utilise les avis enregistrés de moins de 24 h sans appeler Google (après un redémarrage)', async () => {
    mock.method(reviewsDatamapper, 'findCache', async () => ({ data: stored, fetchedAt: new Date() }));
    const body = await (await fetch(`${baseUrl}/api/reviews`)).json();
    assert.equal(body.rating, 4.5);
    assert.equal(googleCalls, 0);
  });

  it('rappelle Google et enregistre la réponse quand les avis enregistrés ont plus de 24 h', async () => {
    mock.method(reviewsDatamapper, 'findCache', async () => ({
      data: stored,
      fetchedAt: new Date(Date.now() - 25 * 60 * 60 * 1000),
    }));
    const save = mock.method(reviewsDatamapper, 'saveCache', async () => {});
    const body = await (await fetch(`${baseUrl}/api/reviews`)).json();
    assert.equal(body.rating, 4.8);
    assert.equal(googleCalls, 1);
    assert.equal(save.mock.callCount(), 1);
    assert.equal(save.mock.calls[0].arguments[0].rating, 4.8);
  });

  it('renvoie les avis enregistrés, même anciens, si Google échoue', async () => {
    mock.method(reviewsDatamapper, 'findCache', async () => ({
      data: stored,
      fetchedAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
    }));
    googleResponse = () => new Response('erreur', { status: 500 });
    const response = await fetch(`${baseUrl}/api/reviews`);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).rating, 4.5);
  });

  it('continue de fonctionner quand la base est injoignable', async () => {
    mock.method(reviewsDatamapper, 'findCache', async () => {
      throw new Error('connexion refusée');
    });
    mock.method(reviewsDatamapper, 'saveCache', async () => {
      throw new Error('connexion refusée');
    });
    const response = await fetch(`${baseUrl}/api/reviews`);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).rating, 4.8);
  });
});
