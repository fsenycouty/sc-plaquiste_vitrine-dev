/**
 * Accès à la table google_reviews_cache : lecture et remplacement du cache des avis Google.
 * Sans base configurée, la lecture renvoie null et l'écriture ne fait rien.
 */
import type { CachedReviews, ReviewsSummary } from '../@types/index.js';
import { pool } from '../database/client.js';

export const reviewsDatamapper = {
  /** Renvoie les avis enregistrés et leur date de récupération, ou null. */
  async findCache(): Promise<CachedReviews | null> {
    if (!pool) return null;
    const { rows } = await pool.query<{ data: ReviewsSummary; fetched_at: Date }>(
      'SELECT data, fetched_at FROM google_reviews_cache WHERE id = 1',
    );
    return rows[0] ? { data: rows[0].data, fetchedAt: rows[0].fetched_at } : null;
  },

  /** Enregistre les avis récupérés auprès de Google (remplace la ligne existante). */
  async saveCache(data: ReviewsSummary, fetchedAt: Date): Promise<void> {
    if (!pool) return;
    await pool.query(
      `INSERT INTO google_reviews_cache (id, data, fetched_at)
       VALUES (1, $1, $2)
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, fetched_at = EXCLUDED.fetched_at`,
      [JSON.stringify(data), fetchedAt],
    );
  },
};
