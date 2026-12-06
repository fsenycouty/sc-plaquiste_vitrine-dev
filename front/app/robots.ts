/**
 * Consignes pour les robots des moteurs de recherche, générées au build : /robots.txt.
 * (La démo Render reste hors des résultats grâce à son en-tête X-Robots-Tag: noindex.)
 */
import type { MetadataRoute } from "next"
import { SITE_URL } from "./config"

// Export statique : fichier généré une fois pendant le build.
export const dynamic = "force-static"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
