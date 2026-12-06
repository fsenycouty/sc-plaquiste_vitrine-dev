/**
 * Middleware générique de validation du corps des requêtes avec un schéma Zod.
 */
import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';
import { BadRequestError } from '../lib/errors.js';

/**
 * Valide `req.body` avec le schéma donné. En cas de succès, remplace le corps par les
 * données nettoyées (espaces retirés, champs inconnus supprimés) ; sinon répond 400.
 */
export function validateBody(schema: ZodType) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      throw new BadRequestError(result.error.issues.map((issue) => issue.message).join(' '));
    }

    req.body = result.data;
    next();
  };
}
