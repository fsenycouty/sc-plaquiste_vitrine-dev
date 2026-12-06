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

/** Numéro français à 10 chiffres, une fois les séparateurs retirés : 0 puis 1 à 9, puis 8 chiffres. */
const FRENCH_PHONE = /^0[1-9]\d{8}$/;

/**
 * Ramène un numéro saisi à ses 10 chiffres nationaux : retire espaces, points, tirets
 * et parenthèses, et remplace l'indicatif +33 ou 0033 (suivi ou non d'un 0) par 0.
 * Ex. « +33 (0)6 12 34 56 78 » → « 0612345678 ».
 */
export function normalizeFrenchPhone(value: string): string {
  return value.replace(/[\s.\-()]/g, '').replace(/^(?:\+33|0033)0?/, '0');
}

/** Présente un numéro national par paires de chiffres : « 06 12 34 56 78 ». */
function formatFrenchPhone(digits: string): string {
  return digits.replace(/(\d{2})(?=\d)/g, '$1 ');
}

/** Champ texte obligatoire, avec un message dédié quand il est absent. */
function requiredText(label: string) {
  return z.string({ error: `${label} est obligatoire.` }).trim();
}

export const contactSchema = z.object({
  fullName: requiredText('Le nom')
    .min(2, { error: 'Le nom doit contenir au moins 2 caractères.' })
    .max(100, { error: 'Le nom ne doit pas dépasser 100 caractères.' }),
  // Numéro français uniquement (fixe ou mobile), avec ou sans +33 / 0033,
  // séparateurs libres ; renvoyé au format « 06 12 34 56 78 ».
  phone: requiredText('Le numéro de téléphone')
    .max(25, { error: 'Le numéro de téléphone n’est pas valide.' })
    .transform(normalizeFrenchPhone)
    .pipe(
      z.string().regex(FRENCH_PHONE, {
        error: 'Le numéro de téléphone doit être un numéro français, par exemple 06 12 34 56 78 ou +33 6 12 34 56 78.',
      }),
    )
    .transform(formatFrenchPhone),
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

