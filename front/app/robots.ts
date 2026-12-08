/**
 * Consignes pour les robots des moteurs de recherche, générées au build : /robots.txt.
 * Hors production (préprod, démo Render), tout le site est interdit aux robots.
 */
import type { MetadataRoute } from "next"
import { IS_INDEXABLE, SITE_URL } from "./config"

// Export statique : fichier généré une fois pendant le build.
export const dynamic = "force-static"

export default function robots(): MetadataRoute.Robots {
  if (!IS_INDEXABLE) return { rules: { userAgent: "*", disallow: "/" } }
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
