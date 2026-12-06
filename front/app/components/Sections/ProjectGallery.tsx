"use client"

/** Réalisations : charge la liste depuis l'API et affiche les photos Cloudinary dans la galerie partagée. */
import { useEffect, useState } from "react"
import type { Project } from "@shared/types"
import { apiUrl, cloudinaryImageUrl } from "../../config"
import Carousel from "../Carousel/Carousel"
import styles from "./ProjectSection.module.css"

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; projects: Project[] }

/** Largeurs proposées au navigateur, qui choisit selon l'écran et la densité de pixels. */
const IMAGE_WIDTHS = [320, 480, 640, 960]

/** Charge les réalisations et les affiche dans une galerie horizontale. */
export default function ProjectGallery() {
  const [state, setState] = useState<State>({ status: "loading" })

  useEffect(() => {
    const controller = new AbortController()

    fetch(apiUrl("/api/projects"), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json() as Promise<Project[]>
      })
      .then((projects) => setState({ status: "ready", projects }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return
        setState({ status: "error" })
      })

    return () => controller.abort()
  }, [])

  const projects = state.status === "ready" ? state.projects : []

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
          {/* Photo entière (souvent un avant/après), servie par Cloudinary : pas besoin de next/image (export statique). */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cloudinaryImageUrl(project.imagePublicId, 640, "pad")}
            srcSet={IMAGE_WIDTHS.map((width) => `${cloudinaryImageUrl(project.imagePublicId, width, "pad")} ${width}w`).join(", ")}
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
