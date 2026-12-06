/**
 * Configuration de l'API : seul endroit qui lit les variables d'environnement (`api/.env`).
 *
 * Les variables sont validées une fois au démarrage avec Zod : une valeur manquante ou
 * invalide arrête l'API avec un message clair, au lieu d'une erreur plus tard.
 * Le reste du code importe `config` et ne lit jamais `process.env` directement.
 */
import 'dotenv/config';
import { z } from 'zod';

/** Valeurs d'exemple de `.env.example`, traitées comme des variables non renseignées. */
const PLACEHOLDER_RESEND_KEY = 're_xxxxxxxxxxxx';
const PLACEHOLDER_DATABASE_CREDENTIALS = 'utilisateur:motdepasse@';

/** Variable facultative : une valeur vide ou une valeur d'exemple compte comme absente. */
function optionalText(isPlaceholder: (value: string) => boolean = () => false) {
  return z.preprocess((value) => {
    if (typeof value !== 'string') return undefined;
    const trimmed = value.trim();
    return trimmed === '' || isPlaceholder(trimmed) ? undefined : trimmed;
  }, z.string().optional());
}

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().int().positive().default(4000),
    // Origines autorisées par CORS, séparées par des virgules.
    CORS_ORIGIN: z.string({ error: 'CORS_ORIGIN doit être définie.' }).trim().min(1, {
      error: 'CORS_ORIGIN doit être définie.',
    }),
    TRUST_PROXY: optionalText(),
    DATABASE_URL: optionalText((value) => value.includes(PLACEHOLDER_DATABASE_CREDENTIALS)),
    RESEND_API_KEY: optionalText((value) => value === PLACEHOLDER_RESEND_KEY),
    MAIL_FROM: optionalText(),
    MAIL_TO: optionalText(),
    GOOGLE_API_KEY: optionalText(),
    PLACE_ID: optionalText(),
  })
  // En production, l'envoi des demandes de contact doit être configuré.
  .superRefine((env, ctx) => {
    if (env.NODE_ENV !== 'production') return;
    for (const key of ['RESEND_API_KEY', 'MAIL_FROM', 'MAIL_TO'] as const) {
      if (!env[key]) {
        ctx.addIssue({ code: 'custom', path: [key], message: `${key} doit être définie en production.` });
      }
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Configuration invalide (api/.env) :\n${z.prettifyError(parsed.error)}`);
}

const env = parsed.data;

export const config = {
  env: env.NODE_ENV,
  isProduction: env.NODE_ENV === 'production',
  isTest: env.NODE_ENV === 'test',
  port: env.PORT,
  corsOrigins: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
  /** Nombre de proxys à faire confiance (ex. 1 derrière Apache chez O2switch), ou valeur Express. */
  trustProxy: env.TRUST_PROXY === undefined ? undefined : Number(env.TRUST_PROXY) || env.TRUST_PROXY,
  /** Absente : l'API fonctionne sans base (cache des avis en mémoire seulement). */
  databaseUrl: env.DATABASE_URL,
  mail: {
    /** Absente hors production : l'e-mail est affiché dans la console au lieu d'être envoyé. */
    resendApiKey: env.RESEND_API_KEY,
    from: env.MAIL_FROM,
    to: env.MAIL_TO,
  },
  google: {
    apiKey: env.GOOGLE_API_KEY,
    placeId: env.PLACE_ID,
  },
};

export type Config = typeof config;
