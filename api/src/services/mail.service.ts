/**
 * Envoi des demandes de contact par e-mail avec Brevo (API d'envoi transactionnel).
 *
 * Sans clé Brevo réelle (développement, tests), l'e-mail est affiché dans la console
 * au lieu d'être envoyé. En production, une clé valide est obligatoire.
 */
import type { ContactRequest } from '../@types/index.js';
import { config } from '../config.js';
import { ServiceUnavailableError } from '../lib/errors.js';

/** Route de l'API Brevo pour les e-mails transactionnels. */
const BREVO_SEND_URL = 'https://api.brevo.com/v3/smtp/email';

/** Délai maximal laissé à Brevo pour accepter l'e-mail. */
const BREVO_TIMEOUT_MS = 10_000;

/** Message renvoyé au visiteur si l'e-mail n'a pas pu partir. */
const SEND_FAILED_MESSAGE =
  "La demande n'a pas pu être envoyée. Merci de réessayer plus tard ou d'appeler le 06 68 81 66 88.";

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

  // Sans Brevo (impossible en production, voir config.ts) : affichage dans la console.
  if (!config.mail) {
    if (!config.isTest) {
      console.info(`[mail non envoyé — aucune clé Brevo]\nSujet : ${subject}\n\n${text}\n`);
    }
    return;
  }

  const { brevoApiKey, from, fromName, to } = config.mail;

  let response: Response;
  try {
    response = await fetch(BREVO_SEND_URL, {
      method: 'POST',
      headers: {
        'api-key': brevoApiKey,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { email: from, name: fromName },
        to: [{ email: to }],
        replyTo: { email: request.email, name: request.fullName },
        subject,
        textContent: text,
        htmlContent: html,
      }),
      signal: AbortSignal.timeout(BREVO_TIMEOUT_MS),
    });
  } catch (error) {
    // Brevo injoignable ou trop lent : le détail reste dans les journaux.
    console.error(`Échec de l'envoi Brevo : ${error instanceof Error ? error.message : String(error)}`);
    throw new ServiceUnavailableError(SEND_FAILED_MESSAGE);
  }

  if (!response.ok) {
    // Clé invalide, expéditeur non validé… : le détail reste dans les journaux ;
    // le visiteur reçoit un message utile.
    const detail = await response.text().catch(() => '');
    console.error(`Échec de l'envoi Brevo (HTTP ${response.status}) : ${detail}`);
    throw new ServiceUnavailableError(SEND_FAILED_MESSAGE);
  }
}
