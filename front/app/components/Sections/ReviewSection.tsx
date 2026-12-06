/**
 * Composant de section : présente les avis Google.
 * Composant serveur : les avis sont lus dans l'API au build et écrits dans le HTML.
 */
import type { ReviewsSummary } from "@shared/types"
import { fetchAtBuild } from "../../lib/fetchAtBuild"
import ReviewCarousel from "./ReviewCarousel"
import styles from "./ReviewSection.module.css"

/** Affiche l'en-tête de la section et le carrousel des avis Google. */
export default async function ReviewSection() {
  const reviews = await fetchAtBuild<ReviewsSummary>("/api/reviews")

  return (
    <section className={styles["google-reviews"]} id="google-reviews" aria-labelledby="google-reviews-title">
      <div className={styles["container"]}>
        <div className={styles["section-heading"]}>
          <div className={styles["google-reviews__heading"]}>
            <span className={styles["google-reviews__source"]}><span className={styles["google-reviews__mark"]} aria-hidden="true">G</span>Avis Google</span>
            <h2 id="google-reviews-title">Les avis de mes clients</h2>
          </div>
          <span className={styles["section-divider"]} aria-hidden="true"></span>
          <p className={styles["section-heading__lead"]}>Ce que mes clients disent de mon travail, publié sur Google.</p>
        </div>
        <ReviewCarousel initialData={reviews} />
      </div>
    </section>
  )
}
