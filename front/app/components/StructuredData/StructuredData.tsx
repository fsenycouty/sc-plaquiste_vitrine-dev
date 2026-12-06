/**
 * Données structurées (schema.org, JSON-LD) décrivant l'entreprise pour Google :
 * activité, coordonnées, zone d'intervention et horaires, affichables dans les résultats
 * de recherche et sur Google Maps.
 */
import { BUSINESS } from "../../lib/business"
import { cloudinaryShareImageUrl, SITE_URL } from "../../config"
import { ABOUT_PHOTO_ID } from "../Sections/AboutSection"

const structuredData = {
  "@context": "https://schema.org",
  "@type": "HomeAndConstructionBusiness",
  "@id": `${SITE_URL}/#entreprise`,
  name: BUSINESS.name,
  legalName: BUSINESS.legalName,
  description:
    "Plaquiste jointeur : cloisons, doublage, faux plafonds, jointoiement, ratissage, crépi intérieur et isolation pour particuliers et professionnels.",
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/logo.png`,
  image: cloudinaryShareImageUrl(ABOUT_PHOTO_ID),
  telephone: BUSINESS.phoneInternational,
  email: BUSINESS.email,
  vatID: BUSINESS.vatNumber,
  address: {
    "@type": "PostalAddress",
    streetAddress: BUSINESS.address.street,
    postalCode: BUSINESS.address.postalCode,
    addressLocality: BUSINESS.address.city,
    addressRegion: BUSINESS.address.region,
    addressCountry: BUSINESS.address.country,
  },
  areaServed: BUSINESS.areaServed.map((name) => ({ "@type": "AdministrativeArea", name })),
  openingHoursSpecification: [
    { opens: "08:00", closes: "12:00" },
    { opens: "13:00", closes: "18:00" },
  ].map((hours) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    ...hours,
  })),
  knowsAbout: ["Cloisons", "Doublage", "Faux plafonds", "Jointoiement", "Ratissage", "Crépi intérieur", "Isolation"],
}

/** Insère les données structurées dans la page (balise script JSON-LD). */
export default function StructuredData() {
  return (
    <script
      type="application/ld+json"
      // Échappe « < » pour qu'aucun texte ne puisse fermer la balise script.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
    />
  )
}
