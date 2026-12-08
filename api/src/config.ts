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
const PLACEHOLDER_BREVO_KEY = 'xkeysib-xxxxxxxxxxxx';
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
    BREVO_API_KEY: optionalText((value) => value === PLACEHOLDER_BREVO_KEY),
    MAIL_FROM: optionalText(),
    MAIL_FROM_NAME: z.string().trim().min(1).default('Site SC Plaquiste'),
    MAIL_TO: optionalText(),
    GOOGLE_API_KEY: optionalText(),
    PLACE_ID: optionalText(),
  })
  // Envoi des e-mails : obligatoire en production ; avec une clé Brevo, expéditeur et destinataire requis.
  .superRefine((env, ctx) => {
    const required = env.NODE_ENV === 'production' || env.BREVO_API_KEY;
    if (!required) return;
    for (const key of ['BREVO_API_KEY', 'MAIL_FROM', 'MAIL_TO'] as const) {
      if (!env[key]) {
        const reason = env.NODE_ENV === 'production' ? 'en production' : 'avec une clé Brevo';
        ctx.addIssue({ code: 'custom', path: [key], message: `${key} doit être définie ${reason}.` });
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
  /** Nombre de proxys à faire confiance (ex. 1 derrière Caddy sur les VPS), ou valeur Express. */
  trustProxy: env.TRUST_PROXY === undefined ? undefined : Number(env.TRUST_PROXY) || env.TRUST_PROXY,
  /** Absente : l'API fonctionne sans base (cache des avis en mémoire seulement). */
  databaseUrl: env.DATABASE_URL,
  /** Null hors production sans clé Brevo : l'e-mail est affiché dans la console au lieu d'être envoyé. */
  mail:
    env.BREVO_API_KEY && env.MAIL_FROM && env.MAIL_TO
      ? { brevoApiKey: env.BREVO_API_KEY, from: env.MAIL_FROM, fromName: env.MAIL_FROM_NAME, to: env.MAIL_TO }
      : null,
  google: {
    apiKey: env.GOOGLE_API_KEY,
    placeId: env.PLACE_ID,
  },
};

export type Config = typeof config;
