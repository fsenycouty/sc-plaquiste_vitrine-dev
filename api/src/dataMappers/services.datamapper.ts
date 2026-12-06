/**
 * Accès à la table services : prestations affichées dans la section « La gamme de services ».
 * Sans base configurée, la liste est vide.
 */
import type { ServiceOffering } from '../@types/index.js';
import { pool } from '../database/client.js';

export const servicesDatamapper = {
  /** Renvoie les prestations dans l'ordre d'affichage. */
  async findAll(): Promise<ServiceOffering[]> {
    if (!pool) return [];
    const { rows } = await pool.query<ServiceOffering>(
      `SELECT id, title, description, image_public_id AS "imagePublicId", image_alt AS "imageAlt"
       FROM services
       ORDER BY position, id`,
    );
    return rows;
  },
};
