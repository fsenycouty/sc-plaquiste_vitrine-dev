/**
 * Exécute un ou plusieurs fichiers SQL du dossier data/ sur la base DATABASE_URL, dans l'ordre.
 * Usage : npm run db:create (tables) ou npm run db:seed (prestations et réalisations de départ).
 */
import { readFile } from 'node:fs/promises';
import { pool } from './client.js';

const files = process.argv.slice(2);

if (files.length === 0) {
  console.error('Indiquer le ou les fichiers SQL à exécuter, ex. data/create_tables.sql.');
  process.exit(1);
}

if (!pool) {
  console.error('DATABASE_URL n’est pas configurée dans api/.env.');
  process.exit(1);
}

try {
  for (const file of files) {
    await pool.query(await readFile(file, 'utf8'));
    console.log(`${file} exécuté.`);
  }
} finally {
  await pool.end();
}
