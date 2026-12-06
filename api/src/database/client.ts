/**
 * Connexion à PostgreSQL partagée par les datamappers.
 * Développement : base locale (Docker) ; production : base PostgreSQL d'O2switch.
 *
 * Sans DATABASE_URL réelle (développement sans base, tests), `pool` vaut null :
 * les datamappers ne lisent ni n'écrivent rien et l'API fonctionne sans base.
 */
import 'dotenv/config';
import pg from 'pg';

/** Identifiants d'exemple de `.env.example` : leur présence signifie qu'aucune base n'est configurée. */
const PLACEHOLDER_CREDENTIALS = 'utilisateur:motdepasse@';

const databaseUrl = process.env.DATABASE_URL;

export const pool =
  databaseUrl && !databaseUrl.includes(PLACEHOLDER_CREDENTIALS)
    ? new pg.Pool({ connectionString: databaseUrl, max: 3 })
    : null;

// Une connexion inactive coupée par le serveur PostgreSQL ne doit pas arrêter l'API.
pool?.on('error', (error) => {
  console.error('Connexion PostgreSQL interrompue :', error.message);
});
