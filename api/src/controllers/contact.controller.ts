/**
 * Contrôleur du formulaire de contact. Le corps a déjà été validé par le middleware Zod.
 */
import type { Request, Response } from 'express';
import type { ContactInput } from '../schemas/contact.schema.js';
import { sendContactEmail } from '../services/mail.service.js';

/** Transmet une demande de contact ou de devis par e-mail à l'artisan. */
export async function createContactRequest(req: Request, res: Response) {
  const { website, ...request } = req.body as ContactInput;

  // Champ piège rempli : on répond comme un succès pour ne pas renseigner le robot.
  if (!website) {
    await sendContactEmail(request);
  }

  res.status(201).json({ message: 'Demande envoyée.' });
}
