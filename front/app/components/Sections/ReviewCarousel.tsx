"use client"

/** Carrousel des avis Google : charge les avis depuis l'API et gère les flèches de défilement. */
import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import type { ReviewsSummary } from "@shared/types"
import styles from "./ReviewSection.module.css"

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; data: ReviewsSummary }

/** Affiche une note sur 5 en étoiles, avec un libellé lisible par les lecteurs d'écran. */
function Stars({ rating }: { rating: number }) {
  const rounded = Math.round(rating)
  return (
    <div className={styles["google-review-stars"]} role="img" aria-label={`Note : ${rating.toLocaleString("fr-FR")} sur 5`}>
      {"★".repeat(rounded)}
      <span className={styles["google-review-stars--empty"]}>{"★".repeat(5 - rounded)}</span>
    </div>
  )
}

/** Charge les avis et les affiche dans une galerie horizontale. */
export default function ReviewCarousel() {
  const [state, setState] = useState<State>({ status: "loading" })
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const controller = new AbortController()

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/reviews`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json() as Promise<ReviewsSummary>
      })
      .then((data) => setState({ status: "ready", data }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return
        setState({ status: "error" })
      })

    return () => controller.abort()
  }, [])

  /** Fait défiler la galerie d'une carte vers la gauche ou la droite. */
  function scrollByCard(direction: -1 | 1) {
    const track = trackRef.current
    const card = track?.querySelector("article")
    if (!track || !card) return
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0
    track.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap) })
  }

  const data = state.status === "ready" ? state.data : null
  const reviews = data?.reviews ?? []

  return (
    <>
      {data?.rating != null && (
        <p className={styles["google-reviews__summary"]}>
          <Stars rating={data.rating} />
          <span>
            <strong>{data.rating.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</strong>
            &nbsp;/&nbsp;5 · {data.totalReviews}&nbsp;avis sur Google
          </span>
        </p>
      )}

      <div className={styles["carousel"]}>
        {reviews.length > 1 && (
          <button type="button" className={`${styles["carousel__arrow"]} ${styles["carousel__arrow--previous"]}`} aria-label="Avis précédent" onClick={() => scrollByCard(-1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
          </button>
        )}

        <div
          ref={trackRef}
          className={`${styles["carousel__track"]} ${styles["google-reviews__track"]}`}
          tabIndex={0}
          aria-label="Avis Google, défilement horizontal"
          aria-busy={state.status === "loading"}
        >
          {state.status === "loading" &&
            [0, 1, 2].map((index) => (
              <article key={index} className={styles["google-review-card"]}>
                <p className={styles["google-review-placeholder"]}>Chargement des avis…</p>
              </article>
            ))}

          {(state.status === "error" || (data && reviews.length === 0)) && (
            <article className={styles["google-review-card"]}>
              <p className={styles["google-review-placeholder"]}>
                {state.status === "error"
                  ? "Les avis Google sont momentanément indisponibles."
                  : "Aucun avis à afficher pour le moment."}
              </p>
            </article>
          )}

          {reviews.map((review) => (
            <article key={`${review.author}-${review.publishedAt}`} className={styles["google-review-card"]}>
              <Stars rating={review.rating} />
              <p className={styles["google-review-text"]}>{review.text}</p>
              <footer className={styles["google-review-footer"]}>
                {review.authorPhotoUrl && (
                  <Image
                    className={styles["google-review-avatar"]}
                    src={review.authorPhotoUrl}
                    alt=""
                    width={40}
                    height={40}
                    referrerPolicy="no-referrer"
                    unoptimized
                  />
                )}
                <div>
                  {review.authorUrl ? (
                    <a className={styles["google-review-author"]} href={review.authorUrl} target="_blank" rel="noopener noreferrer">
                      {review.author}
                    </a>
                  ) : (
                    <span className={styles["google-review-author"]}>{review.author}</span>
                  )}
                  {review.relativeTime && <p className={styles["google-review-date"]}>{review.relativeTime}</p>}
                </div>
              </footer>
            </article>
          ))}
        </div>

        {reviews.length > 1 && (
          <button type="button" className={`${styles["carousel__arrow"]} ${styles["carousel__arrow--next"]}`} aria-label="Avis suivant" onClick={() => scrollByCard(1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
          </button>
        )}
      </div>

      {data?.googleMapsUrl && (
        <p className={styles["google-reviews__more"]}>
          <a href={data.googleMapsUrl} target="_blank" rel="noopener noreferrer">
            Voir tous les avis sur Google Maps
          </a>
        </p>
      )}
    </>
  )
}
