/**
 * Exécute un fichier SQL du dossier data/ sur la base DATABASE_URL.
 * Usage : npm run db:create (tables) ou npm run db:seed (réalisations de départ).
 */
import { readFile } from 'node:fs/promises';
import { pool } from './client.js';

const file = process.argv[2];

if (!file) {
  console.error('Indiquer le fichier SQL à exécuter, ex. data/create_tables.sql.');
  process.exit(1);
}

if (!pool) {
  console.error('DATABASE_URL n’est pas configurée dans api/.env.');
  process.exit(1);
}

const sql = await readFile(file, 'utf8');

try {
  await pool.query(sql);
  console.log(`${file} exécuté.`);
} finally {
  await pool.end();
}
