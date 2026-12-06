/** Composant de section : présente les réalisations de l'artisan. */
import Carousel from "../Carousel/Carousel"
import styles from "./ProjectSection.module.css"

/** Affiche les exemples de chantiers dans une galerie horizontale. */
export default function ProjectSection() {
  return (
    <section className={styles["projects"]} id="projects" aria-labelledby="projects-title">
      <div className={styles["container"]}>
        <div className={styles["section-heading"]}>
          <h2 id="projects-title">Le travail de SC&nbsp;Plaquiste en images</h2>
          <span className={styles["section-divider"]} aria-hidden="true"></span>
          <p className={styles["section-heading__lead"]}>Parce qu&apos;il n&apos;y a de plus belle preuve de mon travail que des exemples — emplacements réservés, à remplacer par de vraies photos de chantier.</p>
        </div>
        <Carousel label="Galerie de réalisations, défilement horizontal" previousLabel="Réalisation précédente" nextLabel="Réalisation suivante">
          <div className={styles["project-card"]}><span>Cloisons — avant/après</span></div>
          <div className={styles["project-card"]}><span>Faux plafond</span></div>
          <div className={styles["project-card"]}><span>Isolation combles</span></div>
          <div className={styles["project-card"]}><span>Jointoiement</span></div>
          <div className={styles["project-card"]}><span>Doublage cloison</span></div>
          <div className={styles["project-card"]}><span>Chantier professionnel</span></div>
        </Carousel>
      </div>
    </section>
  )
}
