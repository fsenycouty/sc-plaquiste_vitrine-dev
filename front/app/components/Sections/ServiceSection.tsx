/**
 * Composant de section : présente les prestations de l'artisan.
 * Composant serveur : les prestations sont lues dans l'API au build et écrites dans le HTML.
 */
import type { ServiceOffering } from "@shared/types"
import { fetchAtBuild } from "../../lib/fetchAtBuild"
import ServiceGallery from "./ServiceGallery"
import styles from "./ServiceSection.module.css"

/** Affiche les prestations dans une galerie horizontale. */
export default async function ServiceSection() {
  const services = await fetchAtBuild<ServiceOffering[]>("/api/services")

  return (
    <section className={styles["services"]} id="services" aria-labelledby="services-title">
      <div className={styles["container"]}>
        <div className={styles["section-heading"]}>
          <h2 id="services-title">La gamme de services de SC&nbsp;Plaquiste</h2>
          <span className={styles["section-divider"]} aria-hidden="true"></span>
          <p className={styles["section-heading__lead"]}>Je vous accompagne du sol au plafond :</p>
        </div>
        <ServiceGallery initialData={services} />
      </div>
    </section>
  )
}
