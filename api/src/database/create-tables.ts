/**
 * Crée les tables dans la base DATABASE_URL à partir de data/create_tables.sql.
 * Usage : npm run db:create
 */
import { readFile } from 'node:fs/promises';
import { pool } from './client.js';

if (!pool) {
  console.error('DATABASE_URL n’est pas configurée dans api/.env.');
  process.exit(1);
}

const sql = await readFile(new URL('../../data/create_tables.sql', import.meta.url), 'utf8');

try {
  await pool.query(sql);
  console.log('Tables créées (ou déjà présentes).');
} finally {
  await pool.end();
}
