/**
 * Types partagés entre l'API (api/) et le site (front/) : le contrat des échanges HTTP.
 *
 * Uniquement des types, effacés à la compilation : rien de ce dossier n'arrive dans
 * le site statique ni dans l'API compilée. Importer avec `import type` :
 *   import type { ReviewsSummary } from '@shared/types/index.js'  (API)
 *   import type { ReviewsSummary } from '@shared/types'           (front)
 *
 * Les types propres à un seul côté restent chez lui (ex. api/src/@types).
 */

// ---------- Erreurs ----------

/** Corps des réponses d'erreur de l'API (4xx, 5xx). */
export type ApiError = {
  error: string;
};

// ---------- Contact : POST /api/contact ----------

/** Prestations proposées dans le sélecteur du formulaire de contact. */
export type Service =
  | 'Cloisons & doublage'
  | 'Faux plafonds'
  | 'Jointoiement'
  | 'Ratissage'
  | 'Mur crépi intérieur'
  | 'Isolation'
  | 'Autre / je ne sais pas encore';

/** Demande de contact ou de devis, telle que transmise à l'artisan. */
export type ContactRequest = {
  fullName: string;
  phone: string;
  email: string;
  service: Service;
  message: string;
};

/** Corps envoyé par le formulaire : la demande et le champ piège anti-robots. */
export type ContactInput = ContactRequest & {
  website?: string;
};

/** Réponse en cas de succès. */
export type ContactResponse = {
  message: string;
};

// ---------- Avis Google : GET /api/reviews ----------

/** Avis Google mis en forme pour le site. */
export type Review = {
  author: string;
  authorUrl: string | null;
  authorPhotoUrl: string | null;
  rating: number;
  text: string;
  relativeTime: string;
  publishedAt: string | null;
  reviewUrl: string | null;
};

/** Note globale, nombre d'avis et avis renvoyés par Google (5 au plus) : commentés d'abord, puis du plus récent au plus ancien. */
export type ReviewsSummary = {
  rating: number | null;
  totalReviews: number;
  googleMapsUrl: string | null;
  reviews: Review[];
};

// ---------- Prestations : GET /api/services ----------

/**
 * Prestation affichée dans la section « La gamme de services ».
 * (À ne pas confondre avec `Service`, la liste du sélecteur du formulaire de contact.)
 */
export type ServiceOffering = {
  id: number;
  title: string;
  /** Texte de la carte ; le texte entre **doubles étoiles** est affiché en gras. */
  description: string;
  /** Identifiant de la photo dans Cloudinary, ou null si la prestation n'a pas encore de photo. */
  imagePublicId: string | null;
  imageAlt: string | null;
};

// ---------- Réalisations : GET /api/projects ----------

/** Réalisation affichée dans la galerie ; la photo est hébergée sur Cloudinary. */
export type Project = {
  id: number;
  title: string;
  service: string;
  /** Identifiant de la photo dans Cloudinary (« Public ID »). */
  imagePublicId: string;
  /** Description de la photo pour les lecteurs d'écran. */
  imageAlt: string;
};
