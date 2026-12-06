/**
 * Types de l'API, regroupés en un seul point d'entrée : `import type { ... } from '../@types/index.js'`.
 *
 * - Les types échangés avec le site viennent de shared/types (dossier partagé avec le front).
 * - Les types propres à l'API sont déclarés ici, ou déduits d'un schéma Zod (z.infer)
 *   à côté de ce schéma, puis réexportés.
 */

export type {
  ApiError,
  ContactInput,
  ContactRequest,
  ContactResponse,
  Project,
  Review,
  ReviewsSummary,
  Service,
  ServiceOffering,
} from '@shared/types/index.js';

export type { GooglePlace } from '../schemas/google-place.schema.js';

import type { ReviewsSummary } from '@shared/types/index.js';

/** Ligne de la table google_reviews_cache. */
export type CachedReviews = {
  data: ReviewsSummary;
  fetchedAt: Date;
};
