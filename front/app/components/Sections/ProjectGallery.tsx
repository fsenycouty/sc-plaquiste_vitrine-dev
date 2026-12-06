"use client"

/** Réalisations : charge la liste depuis l'API et affiche les photos Cloudinary dans la galerie partagée. */
import type { Project } from "@shared/types"
import { cloudinaryImageUrl } from "../../config"
import { useApiData } from "../../hooks/useApiData"
import Carousel from "../Carousel/Carousel"
import styles from "./ProjectSection.module.css"

/** Largeurs proposées au navigateur, qui choisit selon l'écran et la densité de pixels. */
const IMAGE_WIDTHS = [320, 480, 640, 960]

/** Affiche les réalisations lues au build, puis les met à jour depuis l'API. */
export default function ProjectGallery({ initialData }: { initialData: Project[] | null }) {
  const state = useApiData<Project[]>("/api/projects", initialData)
  const projects = state.status === "ready" ? state.data : []

  return (
    <Carousel
      label="Galerie de réalisations, défilement horizontal"
      previousLabel="Réalisation précédente"
      nextLabel="Réalisation suivante"
      busy={state.status === "loading"}
    >
      {/* Cadres vides pendant le chargement, pour éviter que la page saute. */}
      {state.status === "loading" &&
        [0, 1, 2].map((index) => <div key={index} className={styles["project-card"]} aria-hidden="true" />)}

      {(state.status === "error" || (state.status === "ready" && projects.length === 0)) && (
        <p className={`${styles["project-card"]} ${styles["project-card--message"]}`}>
          Les photos de mes chantiers arrivent bientôt.
        </p>
      )}

      {projects.map((project) => (
        <figure key={project.id} className={styles["project-card"]}>
          {/* Photo servie et recadrée par Cloudinary : pas besoin de next/image (export statique). */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cloudinaryImageUrl(project.imagePublicId, 640)}
            srcSet={IMAGE_WIDTHS.map((width) => `${cloudinaryImageUrl(project.imagePublicId, width)} ${width}w`).join(", ")}
            sizes="(max-width: 360px) 100vw, 320px"
            alt={project.imageAlt}
            width={640}
            height={480}
            loading="lazy"
            decoding="async"
          />
          <figcaption>{project.title}</figcaption>
        </figure>
      ))}
    </Carousel>
  )
}
