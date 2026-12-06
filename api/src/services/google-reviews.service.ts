/**
 * Récupère la note et les avis Google de l'établissement via Google Places API (New).
 *
 * La clé API reste côté serveur. Pour limiter les appels facturés, Google n'est appelé
 * qu'une fois par 24 heures : les avis sont gardés en mémoire et enregistrés dans la base
 * (table google_reviews_cache), ce qui survit aux redémarrages de l'API.
 * En cas d'échec de Google, la dernière réponse connue est renvoyée si elle existe.
 */
import type { GooglePlace, ReviewsSummary } from '../@types/index.js';
import { reviewsDatamapper } from '../dataMappers/reviews.datamapper.js';
import { ServiceUnavailableError } from '../lib/errors.js';
import { GOOGLE_PLACE_FIELD_MASK, googlePlaceSchema } from '../schemas/google-place.schema.js';

/** Durée de validité des avis enregistrés : 24 heures, soit un appel à Google par jour au plus. */
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

/** Nombre d'avis affichés : les plus récents parmi les 5 renvoyés par Google. */
const MAX_REVIEWS = 3;

/** Copie en mémoire des avis, pour ne pas interroger la base à chaque visite. */
let cache: { data: ReviewsSummary; fetchedAt: number } | null = null;

/** Vide le cache en mémoire, comme après un redémarrage (utilisé par les tests). */
export function clearReviewsCache() {
  cache = null;
}

/** Indique si les avis ont été récupérés il y a moins de 24 heures. */
function isFresh(entry: { fetchedAt: number }) {
  return Date.now() - entry.fetchedAt < CACHE_TTL_MS;
}

/** Lit les avis enregistrés en base ; une base indisponible ne bloque pas l'affichage. */
async function readStoredReviews() {
  try {
    const stored = await reviewsDatamapper.findCache();
    return stored ? { data: stored.data, fetchedAt: stored.fetchedAt.getTime() } : null;
  } catch (error) {
    console.error('Lecture des avis enregistrés impossible :', error);
    return null;
  }
}

/** Enregistre les avis en base ; un échec est seulement journalisé. */
async function storeReviews(data: ReviewsSummary, fetchedAt: number) {
  try {
    await reviewsDatamapper.saveCache(data, new Date(fetchedAt));
  } catch (error) {
    console.error('Enregistrement des avis impossible :', error);
  }
}

/**
 * Convertit la réponse Google dans le format renvoyé au site : ignore les avis sans texte,
 * trie du plus récent au plus ancien (Google les classe par pertinence) et garde les 3 premiers.
 */
export function toReviewsSummary(place: GooglePlace): ReviewsSummary {
  const reviews = (place.reviews ?? [])
    .map((review) => ({
      author: review.authorAttribution?.displayName ?? 'Client Google',
      authorUrl: review.authorAttribution?.uri ?? null,
      authorPhotoUrl: review.authorAttribution?.photoUri ?? null,
      rating: review.rating ?? 0,
      // Texte tel qu'écrit par le client, plutôt que la traduction automatique de Google.
      text: (review.originalText?.text ?? review.text?.text ?? '').trim(),
      relativeTime: review.relativePublishTimeDescription ?? '',
      publishedAt: review.publishTime ?? null,
      reviewUrl: review.googleMapsUri ?? null,
    }))
    .filter((review) => review.text.length > 0)
    .sort((a, b) => Date.parse(b.publishedAt ?? '') - Date.parse(a.publishedAt ?? '') || 0)
    .slice(0, MAX_REVIEWS);

  return {
    rating: place.rating ?? null,
    totalReviews: place.userRatingCount ?? 0,
    googleMapsUrl: place.googleMapsUri ?? null,
    reviews,
  };
}

/** Appelle Google Places API (New) et valide la réponse. */
async function fetchFromGoogle(apiKey: string, placeId: string): Promise<ReviewsSummary> {
  const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=fr`;
  const response = await fetch(url, {
    headers: {
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': GOOGLE_PLACE_FIELD_MASK,
    },
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Google Places a répondu ${response.status} : ${await response.text()}`);
  }

  return toReviewsSummary(googlePlaceSchema.parse(await response.json()));
}

/**
 * Renvoie les avis : depuis la mémoire, sinon depuis la base (après un redémarrage),
 * et n'appelle Google que si les avis ont plus de 24 heures.
 */
export async function getReviews(): Promise<ReviewsSummary> {
  if (!cache) {
    cache = await readStoredReviews();
  }
  if (cache && isFresh(cache)) {
    return cache.data;
  }

  const apiKey = process.env.GOOGLE_API_KEY;
  const placeId = process.env.PLACE_ID;
  if (!apiKey || !placeId) {
    if (cache) {
      return cache.data;
    }
    throw new ServiceUnavailableError('Les avis Google ne sont pas configurés.');
  }

  try {
    const data = await fetchFromGoogle(apiKey, placeId);
    cache = { data, fetchedAt: Date.now() };
    await storeReviews(data, cache.fetchedAt);
    return data;
  } catch (error) {
    console.error(error);
    if (cache) {
      return cache.data;
    }
    throw new ServiceUnavailableError('Les avis Google sont momentanément indisponibles.');
  }
}
