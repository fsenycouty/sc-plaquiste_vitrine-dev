/**
 * Composant de section : présente les réalisations de l'artisan.
 * Composant serveur : les réalisations sont lues dans l'API au build et écrites dans le HTML.
 */
import type { Project } from "@shared/types"
import { fetchAtBuild } from "../../lib/fetchAtBuild"
import ProjectGallery from "./ProjectGallery"
import styles from "./ProjectSection.module.css"

/** Affiche les exemples de chantiers dans une galerie horizontale. */
export default async function ProjectSection() {
  const projects = await fetchAtBuild<Project[]>("/api/projects")

  return (
    <section className={styles["projects"]} id="projects" aria-labelledby="projects-title">
      <div className={styles["container"]}>
        <div className={styles["section-heading"]}>
          <h2 id="projects-title">Le travail de SC&nbsp;Plaquiste en images</h2>
          <span className={styles["section-divider"]} aria-hidden="true"></span>
          <p className={styles["section-heading__lead"]}>Parce qu&apos;il n&apos;y a de plus belle preuve de mon travail que des exemples de chantiers.</p>
        </div>
        <ProjectGallery initialData={projects} />
      </div>
    </section>
  )
}
