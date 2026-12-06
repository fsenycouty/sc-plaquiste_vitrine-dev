/**
 * Contrôleur des avis Google affichés sur le site.
 */
import type { Request, Response } from 'express';
import { getReviews } from '../services/google-reviews.service.js';

/** Renvoie la note globale et les derniers avis Google de l'établissement. */
export async function listReviews(_req: Request, res: Response) {
  const reviews = await getReviews();
  // Les navigateurs peuvent garder la réponse 1 heure.
  res.set('Cache-Control', 'public, max-age=3600');
  res.status(200).json(reviews);
}
