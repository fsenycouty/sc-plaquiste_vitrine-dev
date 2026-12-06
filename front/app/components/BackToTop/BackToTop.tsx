"use client"

/** Bouton fixe en bas à droite de l'écran pour revenir en haut de la page. */
import { useEffect, useState } from "react"
import styles from "./BackToTop.module.css"

/** Distance de défilement, en pixels, à partir de laquelle le bouton apparaît. */
const SCROLL_THRESHOLD = 400

/** Affiche le bouton après un peu de défilement et remonte en haut au clic. */
export default function BackToTop() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    /** Met à jour la visibilité selon la position de défilement. */
    function handleScroll() {
      setIsVisible(window.scrollY > SCROLL_THRESHOLD)
    }

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  /** Remonte en haut, sans animation si l'utilisateur limite les mouvements. */
  function scrollToTop() {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" })
  }

  return (
    <button
      type="button"
      className={`${styles.backToTop} ${isVisible ? styles.visible : ""}`}
      onClick={scrollToTop}
      aria-label="Revenir en haut de la page"
      tabIndex={isVisible ? 0 : -1}
      aria-hidden={!isVisible}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
        <path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
