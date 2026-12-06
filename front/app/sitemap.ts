/**
 * Plan du site pour les moteurs de recherche, généré au build : /sitemap.xml.
 */
import type { MetadataRoute } from "next"
import { SITE_URL } from "./config"

// Export statique : fichier généré une fois pendant le build.
export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/mentions-legales/`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/politique-de-confidentialite/`, changeFrequency: "yearly", priority: 0.2 },
  ]
}
