/**
 * Envoi des demandes de contact par e-mail avec Resend.
 *
 * Sans clé Resend réelle (développement, tests), l'e-mail est affiché dans la console
 * au lieu d'être envoyé. En production, une clé valide est obligatoire.
 */
import { Resend } from 'resend';
import type { ContactRequest } from '../schemas/contact.schema.js';

/** Valeur d'exemple de `.env.example`, considérée comme une absence de clé. */
const PLACEHOLDER_KEY = 're_xxxxxxxxxxxx';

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
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM;
  const to = process.env.MAIL_TO;
  const { subject, text, html } = buildContactEmail(request);

  if (!apiKey || apiKey === PLACEHOLDER_KEY) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('RESEND_API_KEY doit être définie en production.');
    }
    if (process.env.NODE_ENV !== 'test') {
      console.info(`[mail non envoyé — aucune clé Resend]\nÀ : ${to}\nSujet : ${subject}\n\n${text}\n`);
    }
    return;
  }

  if (!from || !to) {
    throw new Error('MAIL_FROM et MAIL_TO doivent être définies pour envoyer les e-mails.');
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from,
    to,
    replyTo: request.email,
    subject,
    text,
    html,
  });

  if (error) {
    throw new Error(`Échec de l'envoi Resend : ${error.message}`);
  }
}
