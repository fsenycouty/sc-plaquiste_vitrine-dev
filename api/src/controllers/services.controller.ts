/**
 * Contrôleur des prestations affichées dans la section « La gamme de services ».
 */
import type { Request, Response } from 'express';
import { servicesDatamapper } from '../dataMappers/services.datamapper.js';

/** Renvoie la liste des prestations dans l'ordre d'affichage. */
export async function listServices(_req: Request, res: Response) {
  const services = await servicesDatamapper.findAll();
  // Les navigateurs peuvent garder la réponse 5 minutes.
  res.set('Cache-Control', 'public, max-age=300');
  res.status(200).json(services);
}
