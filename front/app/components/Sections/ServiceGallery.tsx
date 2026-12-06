"use client"

/** Prestations : charge la liste depuis l'API et l'affiche dans la galerie partagée. */
import type { ReactNode } from "react"
import type { ServiceOffering } from "@shared/types"
import { cloudinaryImageUrl } from "../../config"
import { useApiData } from "../../hooks/useApiData"
import Carousel from "../Carousel/Carousel"
import styles from "./ServiceSection.module.css"

/** Largeurs proposées au navigateur, qui choisit selon l'écran et la densité de pixels. */
const PHOTO_WIDTHS = [320, 480, 640, 960]

/** Affiche en gras le texte placé entre **doubles étoiles** (sans interpréter de HTML). */
function withBold(text: string): ReactNode[] {
  return text.split(/\*\*(.+?)\*\*/g).map((part, index) => (index % 2 === 1 ? <strong key={index}>{part}</strong> : part))
}

/** Photo d'une prestation, servie et recadrée par Cloudinary, ou cadre d'attente sans photo. */
function ServicePhoto({ publicId, alt }: { publicId: string | null; alt: string | null }) {
  if (!publicId) {
    return <div className={styles["service-card__photo"]} aria-hidden="true" />
  }

  return (
    <div className={styles["service-card__photo"]}>
      {/* eslint-disable-next-line @next/next/no-img-element -- export statique : Cloudinary redimensionne */}
      <img
        src={cloudinaryImageUrl(publicId, 640)}
        srcSet={PHOTO_WIDTHS.map((width) => `${cloudinaryImageUrl(publicId, width)} ${width}w`).join(", ")}
        sizes="(max-width: 330px) 100vw, 290px"
        alt={alt ?? ""}
        width={640}
        height={480}
        loading="lazy"
        decoding="async"
      />
    </div>
  )
}

/** Affiche les prestations lues au build, puis les met à jour depuis l'API. */
export default function ServiceGallery({ initialData }: { initialData: ServiceOffering[] | null }) {
  const state = useApiData<ServiceOffering[]>("/api/services", initialData)
  const services = state.status === "ready" ? state.data : []

  return (
    <Carousel
      label="Liste des prestations, défilement horizontal"
      previousLabel="Prestation précédente"
      nextLabel="Prestation suivante"
      busy={state.status === "loading"}
    >
      {/* Cartes vides pendant le chargement, pour éviter que la page saute. */}
      {state.status === "loading" &&
        [0, 1, 2].map((index) => (
          <div key={index} className={styles["service-card"]} aria-hidden="true">
            <div className={styles["service-card__photo"]} />
          </div>
        ))}

      {(state.status === "error" || (state.status === "ready" && services.length === 0)) && (
        <p className={`${styles["service-card"]} ${styles["service-card--message"]}`}>
          Cloisons, faux plafonds, jointoiement, ratissage, crépi et isolation : appelez-moi au 06&nbsp;68&nbsp;81&nbsp;66&nbsp;88 pour en parler.
        </p>
      )}

      {services.map((service) => (
        <article key={service.id} className={styles["service-card"]}>
          <ServicePhoto publicId={service.imagePublicId} alt={service.imageAlt} />
          <h3>{service.title}</h3>
          <p>{withBold(service.description)}</p>
        </article>
      ))}
    </Carousel>
  )
}
