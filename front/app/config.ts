/**
 * Configuration du site : seul endroit qui lit les variables d'environnement (`front/.env.local`).
 *
 * Next remplace `process.env.NEXT_PUBLIC_…` par sa valeur au build : la variable doit donc
 * être écrite en entier ici (pas de `process.env[nom]`).
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"

/**
 * Construit l'URL d'une route de l'API, ex. `apiUrl("/api/reviews")`.
 *
 * En développement, l'API pointe vers `localhost` : on la remplace par l'adresse utilisée
 * pour ouvrir le site. Ainsi le même réglage marche sur le PC (localhost:3000 → localhost:4000)
 * et sur le mobile (192.168.1.18:3000 → 192.168.1.18:4000). En production, l'URL est gardée telle quelle.
 */
export function apiUrl(path: string): string {
  const url = new URL(path, API_URL)
  if (url.hostname === "localhost" && typeof window !== "undefined") {
    url.hostname = window.location.hostname
  }
  return url.toString()
}
