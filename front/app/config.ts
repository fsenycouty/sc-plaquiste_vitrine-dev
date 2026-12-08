/**
 * Configuration du site : seul endroit qui lit les variables d'environnement (`front/.env.local`).
 *
 * Next remplace `process.env.NEXT_PUBLIC_…` par sa valeur au build : la variable doit donc
 * être écrite en entier ici (pas de `process.env[nom]`).
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"

/** Adresse publique du site (sans / final), pour les liens absolus : Google, aperçus de partage, sitemap. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "")

/** Nom du compte Cloudinary qui héberge les photos des réalisations. */
export const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? ""

/**
 * Environnement du site : "prod", "preprod", "demo" (Render) ou "development".
 * Seule la production est proposée aux moteurs de recherche.
 */
export const SITE_ENV = process.env.NEXT_PUBLIC_SITE_ENV ?? "development"
export const IS_INDEXABLE = SITE_ENV === "prod"

/**
 * Adresse de l'API pendant le build, si elle diffère de l'adresse publique : sur les VPS,
 * le site est construit sur le serveur et lit l'API par 127.0.0.1. Variable serveur (pas de
 * NEXT_PUBLIC_) : elle n'est lue que par les composants serveur et n'entre pas dans le bundle.
 */
const API_BUILD_URL = process.env.API_BUILD_URL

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

/** URL d'une photo Cloudinary au format des aperçus de partage (1200 × 630, JPEG). */
export function cloudinaryShareImageUrl(publicId: string): string {
  return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/c_fill,w_1200,h_630,g_auto,f_jpg,q_auto/${publicId}`
}

/**
 * URL d'une photo Cloudinary recadrée en 4:3 pour remplir sa carte, à la largeur demandée.
 * Cloudinary centre le recadrage sur le sujet de la photo et choisit le format
 * (WebP, AVIF…) et la compression selon le navigateur.
 */
export function cloudinaryImageUrl(publicId: string, width: number): string {
  const transformation = `c_fill,ar_4:3,g_auto,f_auto,q_auto,w_${width}`
  return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/${transformation}/${publicId}`
}

/** URL d'une route de l'API à lire pendant le build (composants serveur uniquement). */
export function buildApiUrl(path: string): string {
  return API_BUILD_URL ? new URL(path, API_BUILD_URL).toString() : apiUrl(path)
}
