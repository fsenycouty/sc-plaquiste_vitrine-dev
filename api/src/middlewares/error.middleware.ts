/**
 * Gestion centralisée des erreurs : réponses JSON homogènes et aucun détail interne exposé.
 */
import type { NextFunction, Request, Response } from 'express';
import { HttpClientError, NotFoundError } from '../lib/errors.js';

/** Répond 404 pour toute route inconnue. */
export function notFound(_req: Request, _res: Response, next: NextFunction) {
  next(new NotFoundError('Ressource introuvable.'));
}

/** Transforme les erreurs en réponse JSON ; les erreurs inattendues sont journalisées. */
export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof HttpClientError) {
    res.status(error.status).json({ error: error.message });
    return;
  }

  // Corps JSON illisible ou trop volumineux, signalé par express.json().
  if (typeof error === 'object' && error !== null && 'type' in error) {
    if (error.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Le corps de la requête n’est pas un JSON valide.' });
      return;
    }
    if (error.type === 'entity.too.large') {
      res.status(413).json({ error: 'La requête est trop volumineuse.' });
      return;
    }
  }

  console.error(error);
  res.status(500).json({ error: 'Une erreur interne est survenue. Merci de réessayer plus tard.' });
}
