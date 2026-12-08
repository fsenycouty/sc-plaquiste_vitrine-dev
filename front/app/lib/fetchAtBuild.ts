/**
 * Lecture de l'API depuis un composant serveur, donc pendant `next build` (export statique) :
 * les données sont écrites dans le HTML, lisibles par Google et affichées sans attendre.
 *
 * Si l'API ne répond pas, renvoie null au lieu de faire échouer le build : la galerie
 * charge alors ses données dans le navigateur, comme avant.
 * À n'utiliser que dans un composant serveur (pas de "use client").
 */
import { buildApiUrl } from "../config"

/** Temps laissé à l'API pour répondre : sur Render gratuit, son réveil prend jusqu'à une minute. */
const BUILD_TIMEOUT_MS = 90_000

/** Renvoie les données de `path` (ex. "/api/services"), ou null si l'API est injoignable. */
export async function fetchAtBuild<T>(path: string): Promise<T | null> {
  const url = buildApiUrl(path)
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(BUILD_TIMEOUT_MS) })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return (await response.json()) as T
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error)
    console.warn(`[build] ${url} injoignable (${reason}) : données chargées dans le navigateur.`)
    return null
  }
}
