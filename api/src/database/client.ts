/**
 * Connexion à PostgreSQL (Neon) partagée par les datamappers.
 *
 * Sans DATABASE_URL réelle (développement sans base, tests), `pool` vaut null :
 * les datamappers ne lisent ni n'écrivent rien et l'API fonctionne sans base.
 */
import 'dotenv/config';
import pg from 'pg';

/** Valeur d'exemple de `.env.example`, considérée comme une absence de base. */
const PLACEHOLDER_URL = 'postgresql://utilisateur:motdepasse@hote/base?sslmode=require';

const databaseUrl = process.env.DATABASE_URL;

export const pool =
  databaseUrl && databaseUrl !== PLACEHOLDER_URL
    ? new pg.Pool({ connectionString: databaseUrl, max: 3 })
    : null;

// Une connexion inactive coupée par Neon ne doit pas arrêter l'API.
pool?.on('error', (error) => {
  console.error('Connexion PostgreSQL interrompue :', error.message);
});
