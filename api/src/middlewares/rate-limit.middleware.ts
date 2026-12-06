/**
 * Limitation du nombre de requêtes par adresse IP, pour freiner le spam.
 */
import { rateLimit } from 'express-rate-limit';
import { config } from '../config.js';

/** Formulaire de contact : 5 demandes par quart d'heure et par IP (désactivé pendant les tests). */
export const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Trop de demandes envoyées. Merci de réessayer dans quelques minutes.' },
  skip: () => config.isTest,
});
