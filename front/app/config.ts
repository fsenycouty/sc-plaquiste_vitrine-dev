/**
 * Configuration du site : seul endroit qui lit les variables d'environnement (`front/.env.local`).
 *
 * Next remplace `process.env.NEXT_PUBLIC_…` par sa valeur au build : la variable doit donc
 * être écrite en entier ici (pas de `process.env[nom]`).
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"

/** Nom du compte Cloudinary qui héberge les photos des réalisations. */
export const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? ""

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

/**
 * Mise au format 4:3 d'une photo :
 * - `fill` recadre la photo en gardant le sujet au centre ;
 * - `pad` garde la photo entière (ex. montage avant/après) sur un fond de la couleur des cartes.
 */
export type ImageFit = "fill" | "pad"

const FIT_TRANSFORMATIONS: Record<ImageFit, string> = {
  fill: "c_fill,ar_4:3,g_auto",
  pad: "c_pad,ar_4:3,b_rgb:201e24",
}

/**
 * URL d'une photo Cloudinary au format 4:3, à la largeur demandée.
 * Cloudinary choisit le format (WebP, AVIF…) et la compression selon le navigateur.
 */
export function cloudinaryImageUrl(publicId: string, width: number, fit: ImageFit = "fill"): string {
  const transformation = `${FIT_TRANSFORMATIONS[fit]},f_auto,q_auto,w_${width}`
  return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/${transformation}/${publicId}`
}
