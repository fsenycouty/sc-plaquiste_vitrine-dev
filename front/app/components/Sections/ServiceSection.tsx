/** Composant de section : présente les prestations de l'artisan. */
import Carousel from "../Carousel/Carousel"
import { cloudinaryImageUrl } from "../../config"
import styles from "./ServiceSection.module.css"

/** Largeurs proposées au navigateur, qui choisit selon l'écran et la densité de pixels. */
const PHOTO_WIDTHS = [320, 480, 640, 960]

/**
 * Photo d'une prestation (montage avant/après), hébergée sur Cloudinary et affichée en entier.
 * `publicId` : « Public ID » de la photo dans la médiathèque Cloudinary.
 */
function ServicePhoto({ publicId, alt }: { publicId: string; alt: string }) {
  return (
    <div className={styles["service-card__photo"]}>
      {/* eslint-disable-next-line @next/next/no-img-element -- export statique : Cloudinary redimensionne */}
      <img
        src={cloudinaryImageUrl(publicId, 640, "pad")}
        srcSet={PHOTO_WIDTHS.map((width) => `${cloudinaryImageUrl(publicId, width, "pad")} ${width}w`).join(", ")}
        sizes="(max-width: 330px) 100vw, 290px"
        alt={alt}
        width={640}
        height={480}
        loading="lazy"
        decoding="async"
      />
    </div>
  )
}

/** Affiche les prestations dans une galerie horizontale. */
export default function ServiceSection() {
  return (
    <section className={styles["services"]} id="services" aria-labelledby="services-title">
      <div className={styles["container"]}>
        <div className={styles["section-heading"]}>
          <h2 id="services-title">La gamme de services de SC&nbsp;Plaquiste</h2>
          <span className={styles["section-divider"]} aria-hidden="true"></span>
          <p className={styles["section-heading__lead"]}>Je vous accompagne du sol au plafond :</p>
        </div>
        <Carousel label="Liste des prestations, défilement horizontal" previousLabel="Prestation précédente" nextLabel="Prestation suivante">
          <article className={styles["service-card"]}>
            <ServicePhoto publicId="chris3_qgnwnx" alt="Avant/après : grand volume brut sous l'ossature du plafond, puis plafond posé et cloisons montées sur rails métalliques" />
            <h3>Cloisons &amp; doublage</h3>
            <p>Montage des rails, <strong>doublage des cloisons</strong> existantes ou construction de nouveaux espaces.</p>
          </article>
          <article className={styles["service-card"]}>
            <ServicePhoto publicId="chris5_dsbffo" alt="Avant/après : couloir au plafond brut avec les plaques prêtes à poser, puis faux plafond posé et jointé" />
            <h3>Faux plafonds</h3>
            <p>Vous souhaitez faire installer un <strong>faux plafond</strong> ou repeindre celui-ci ? Je me charge de tous les travaux en autonomie.</p>
          </article>
          <article className={styles["service-card"]}>
            <ServicePhoto publicId="chris2_anv1k6" alt="Avant/après : mur abîmé autour d'un placard, puis plaques de plâtre neuves avec bandes et joints" />
            <h3>Jointoiement</h3>
            <p>Installation des <strong>plaques de plâtre</strong> selon la méthode de pose choisie et application des <strong>bandes à joint</strong>.</p>
          </article>
          <article className={styles["service-card"]}>
            <div className={styles["service-card__photo"]} role="img" aria-label="Photo de chantier — ratissage à intégrer"></div>
            <h3>Ratissage</h3>
            <p>Préparation et lissage des surfaces pour obtenir des murs réguliers et prêts à recevoir leur finition.</p>
          </article>
          <article className={styles["service-card"]}>
            <div className={styles["service-card__photo"]} role="img" aria-label="Photo de chantier — mur crépi intérieur à intégrer"></div>
            <h3>Mur crépi intérieur</h3>
            <p>Réalisation ou rénovation de crépi intérieur pour donner du relief et une finition soignée à vos murs.</p>
          </article>
          <article className={styles["service-card"]}>
            <div className={styles["service-card__photo"]} role="img" aria-label="Photo de chantier — isolation à intégrer"></div>
            <h3>Isolation</h3>
            <p>Amélioration des <strong>performances énergétiques</strong> : je vous conseille sur le choix du matériau isolant, en intérieur comme en extérieur.</p>
          </article>
        </Carousel>
      </div>
    </section>
  )
}
