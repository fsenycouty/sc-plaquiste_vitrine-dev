"use client"

/**
 * Galerie horizontale partagée (Services, Réalisations, Avis) : défilement au doigt ou
 * à la molette, et flèches sur ordinateur. Les flèches disparaissent quand toutes les
 * cartes sont visibles et se désactivent au début et à la fin de la galerie.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import styles from "./Carousel.module.css"

type CarouselProps = {
  /** Libellé de la galerie pour les lecteurs d'écran. */
  label: string
  /** Libellés des flèches, ex. « Prestation précédente » / « Prestation suivante ». */
  previousLabel: string
  nextLabel: string
  /** Indique un contenu en cours de chargement. */
  busy?: boolean
  children: ReactNode
}

/** Marge de tolérance (px) pour les arrondis de position de défilement. */
const EDGE_TOLERANCE = 2

export default function Carousel({ label, previousLabel, nextLabel, busy = false, children }: CarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [canScrollPrevious, setCanScrollPrevious] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(false)

  /** Met à jour l'état des flèches selon la position de défilement. */
  const updateArrows = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const maxScroll = track.scrollWidth - track.clientWidth
    setCanScrollPrevious(track.scrollLeft > EDGE_TOLERANCE)
    setCanScrollNext(track.scrollLeft < maxScroll - EDGE_TOLERANCE)
  }, [])

  // Recalcule après chaque rendu : le contenu peut changer (ex. avis chargés après coup).
  useEffect(() => {
    updateArrows()
  })

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const observer = new ResizeObserver(updateArrows)
    observer.observe(track)
    track.addEventListener("scroll", updateArrows, { passive: true })
    return () => {
      observer.disconnect()
      track.removeEventListener("scroll", updateArrows)
    }
  }, [updateArrows])

  /** Fait défiler la galerie d'une carte vers la gauche ou la droite. */
  function scrollByCard(direction: -1 | 1) {
    const track = trackRef.current
    const card = track?.firstElementChild
    if (!track || !card) return
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0
    track.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap) })
  }

  const hasOverflow = canScrollPrevious || canScrollNext

  return (
    <div className={styles["carousel"]}>
      {hasOverflow && (
        <button
          type="button"
          className={`${styles["carousel__arrow"]} ${styles["carousel__arrow--previous"]}`}
          aria-label={previousLabel}
          disabled={!canScrollPrevious}
          onClick={() => scrollByCard(-1)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
      )}

      <div ref={trackRef} className={styles["carousel__track"]} tabIndex={0} aria-label={label} aria-busy={busy}>
        {children}
      </div>

      {hasOverflow && (
        <button
          type="button"
          className={`${styles["carousel__arrow"]} ${styles["carousel__arrow--next"]}`}
          aria-label={nextLabel}
          disabled={!canScrollNext}
          onClick={() => scrollByCard(1)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        </button>
      )}
    </div>
  )
}
