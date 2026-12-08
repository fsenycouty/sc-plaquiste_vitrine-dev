/**
 * Connexion à PostgreSQL partagée par les datamappers.
 * Développement : base locale (Docker) ; prod et préprod : conteneur PostgreSQL de chaque VPS (compose.yaml).
 *
 * Sans DATABASE_URL réelle (développement sans base, tests), `pool` vaut null :
 * les datamappers ne lisent ni n'écrivent rien et l'API fonctionne sans base.
 */
import pg from 'pg';
import { config } from '../config.js';

export const pool = config.databaseUrl
  ? new pg.Pool({
      connectionString: config.databaseUrl,
      max: 3,
      // Base arrêtée ou injoignable : erreur au bout de 5 s au lieu d'une attente sans fin.
      connectionTimeoutMillis: 5000,
    })
  : null;

// Une connexion inactive coupée par le serveur PostgreSQL ne doit pas arrêter l'API.
pool?.on('error', (error) => {
  console.error('Connexion PostgreSQL interrompue :', error.message);
});
