/**
 * Accès à la table projects : réalisations affichées dans la galerie du site.
 * Sans base configurée, la liste est vide.
 */
import type { Project } from '../@types/index.js';
import { pool } from '../database/client.js';

export const projectsDatamapper = {
  /** Renvoie les réalisations dans l'ordre d'affichage. */
  async findAll(): Promise<Project[]> {
    if (!pool) return [];
    const { rows } = await pool.query<Project>(
      `SELECT id, title, service, image_public_id AS "imagePublicId", image_alt AS "imageAlt"
       FROM projects
       ORDER BY position, id`,
    );
    return rows;
  },
};
