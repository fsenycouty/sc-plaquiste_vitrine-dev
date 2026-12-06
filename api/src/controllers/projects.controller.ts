/**
 * Contrôleur des réalisations affichées dans la galerie du site.
 */
import type { Request, Response } from 'express';
import { projectsDatamapper } from '../dataMappers/projects.datamapper.js';

/** Renvoie la liste des réalisations dans l'ordre d'affichage. */
export async function listProjects(_req: Request, res: Response) {
  const projects = await projectsDatamapper.findAll();
  // Les navigateurs peuvent garder la réponse 5 minutes.
  res.set('Cache-Control', 'public, max-age=300');
  res.status(200).json(projects);
}
