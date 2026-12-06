/**
 * Envoi des demandes de contact par e-mail avec Resend.
 *
 * Sans clé Resend réelle (développement, tests), l'e-mail est affiché dans la console
 * au lieu d'être envoyé. En production, une clé valide est obligatoire.
 */
import { Resend } from 'resend';
import type { ContactRequest } from '../@types/index.js';
import { config } from '../config.js';
import { ServiceUnavailableError } from '../lib/errors.js';

/** Échappe le texte saisi par le visiteur avant de l'insérer dans le HTML de l'e-mail. */
function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Construit le sujet, la version texte et la version HTML de l'e-mail. */
export function buildContactEmail(request: ContactRequest) {
  const subject = `Demande de devis — ${request.service} — ${request.fullName}`;

  const rows: [string, string][] = [
    ['Nom', request.fullName],
    ['Téléphone', request.phone],
    ['E-mail', request.email],
    ['Prestation', request.service],
  ];

  const text = [
    'Nouvelle demande depuis le site SC Plaquiste',
    '',
    ...rows.map(([label, value]) => `${label} : ${value}`),
    '',
    'Message :',
    request.message,
  ].join('\n');

  const html = `
    <h2>Nouvelle demande depuis le site SC Plaquiste</h2>
    <table cellpadding="6" style="border-collapse:collapse">
      ${rows
        .map(([label, value]) => `<tr><th align="left">${label}</th><td>${escapeHtml(value)}</td></tr>`)
        .join('')}
    </table>
    <h3>Message</h3>
    <p style="white-space:pre-line">${escapeHtml(request.message)}</p>
  `;

  return { subject, text, html };
}

/** Envoie la demande à l'artisan ; « Répondre » dans sa messagerie écrit directement au visiteur. */
export async function sendContactEmail(request: ContactRequest): Promise<void> {
  const { subject, text, html } = buildContactEmail(request);

  // Sans Resend (impossible en production, voir config.ts) : affichage dans la console.
  if (!config.mail) {
    if (!config.isTest) {
      console.info(`[mail non envoyé — aucune clé Resend]\nSujet : ${subject}\n\n${text}\n`);
    }
    return;
  }

  const { resendApiKey, from, to } = config.mail;
  const resend = new Resend(resendApiKey);
  const { error } = await resend.emails.send({
    from,
    to,
    replyTo: request.email,
    subject,
    text,
    html,
  });

  if (error) {
    // Le détail reste dans les journaux ; le visiteur reçoit un message utile.
    console.error(`Échec de l'envoi Resend : ${error.message}`);
    throw new ServiceUnavailableError(
      "La demande n'a pas pu être envoyée. Merci de réessayer plus tard ou d'appeler le 06 68 81 66 88.",
    );
  }
}
