/**
 * Schéma Zod des demandes envoyées par le formulaire de contact du site.
 */
import { z } from 'zod';
import type { ContactInput, Service } from '../@types/index.js';

/** Prestations proposées dans le sélecteur du formulaire (vérifiées contre le type partagé `Service`). */
export const SERVICES = [
  'Cloisons & doublage',
  'Faux plafonds',
  'Jointoiement',
  'Ratissage',
  'Mur crépi intérieur',
  'Isolation',
  'Autre / je ne sais pas encore',
] as const satisfies readonly Service[];

/** Champ texte obligatoire, avec un message dédié quand il est absent. */
function requiredText(label: string) {
  return z.string({ error: `${label} est obligatoire.` }).trim();
}

export const contactSchema = z.object({
  fullName: requiredText('Le nom')
    .min(2, { error: 'Le nom doit contenir au moins 2 caractères.' })
    .max(100, { error: 'Le nom ne doit pas dépasser 100 caractères.' }),
  // Chiffres, espaces, points, tirets et « + » initial : 06 68 81 66 88, +33 6 68 81 66 88…
  phone: requiredText('Le numéro de téléphone').regex(/^\+?[0-9 .-]{10,20}$/, {
    error: 'Le numéro de téléphone n’est pas valide.',
  }),
  email: requiredText('L’adresse e-mail')
    .max(254, { error: 'L’adresse e-mail est trop longue.' })
    .pipe(z.email({ error: 'L’adresse e-mail n’est pas valide.' })),
  service: z.enum(SERVICES, { error: 'Le type de prestation n’est pas reconnu.' }),
  message: requiredText('Le message')
    .min(10, { error: 'Le message doit contenir au moins 10 caractères.' })
    .max(3000, { error: 'Le message ne doit pas dépasser 3000 caractères.' }),
  // Champ piège invisible pour les humains : un robot qui le remplit est ignoré.
  website: z.string().optional(),
  // Le schéma doit produire exactement le type partagé avec le front.
}) satisfies z.ZodType<ContactInput>;

