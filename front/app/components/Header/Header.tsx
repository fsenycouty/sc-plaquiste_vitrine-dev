"use client"

/** En-tête partagé : coordonnées, identité du site et navigation principale. */
import { useEffect, useState } from "react"
import Image from "next/image"
import styles from "./Header.module.css"

/** Défilement, en pixels, à partir duquel l'en-tête se réduit et devient translucide. */
const SCROLL_THRESHOLD = 40

/** Affiche l'en-tête, contrôle le menu mobile et réduit l'en-tête au défilement. */
export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    /** Passe l'en-tête en version compacte dès que la page a un peu défilé. */
    function handleScroll() {
      setIsScrolled(window.scrollY > SCROLL_THRESHOLD)
    }

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  /** Ferme le menu après le choix d'une section. */
  function closeMenu() {
    setIsMenuOpen(false)
  }

  return (
    <>
      <div className={styles.topBar}>
        <div className={styles.topBarContainer}>
          <span>Lun–Ven : 8h–12h &amp; 13h–18h</span>
          <a href="tel:0668816688">06 68 81 66 88</a>
        </div>
      </div>
      <header className={`${styles.siteHeader} ${isScrolled ? styles.siteHeaderScrolled : ""}`}>
        <div className={styles.siteHeaderNav}>
          <a href="" className={styles.logo} aria-label="SC Plaquiste — retour à l'accueil" onClick={closeMenu}>
            <span className={styles.logoBadge}>
              <Image src="/logo.png" alt="Logo SC Plaquiste — Plaquiste, Jointeur, Isolation" width={60} height={60} />
            </span>
          </a>

          <button
            className={styles.menuToggle}
            type="button"
            aria-expanded={isMenuOpen}
            aria-controls="primary-navigation"
            aria-label={isMenuOpen ? "Fermer le menu de navigation" : "Ouvrir le menu de navigation"}
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <span aria-hidden="true" />
          </button>

          <nav aria-label="Navigation principale">
            <ul id="primary-navigation" className={`${styles.navLinks} ${isMenuOpen ? styles.navLinksOpen : ""}`}>
              <li><a href="#about" onClick={closeMenu}><span className={styles.navLabel}>À propos</span></a></li>
              <li><a href="#commitments" onClick={closeMenu}><span className={styles.navLabel}>Engagements</span></a></li>
              <li><a href="#services" onClick={closeMenu}><span className={styles.navLabel}>Services</span></a></li>
              <li><a href="#projects" onClick={closeMenu}><span className={styles.navLabel}>Réalisations</span></a></li>
              <li><a href="#google-reviews" onClick={closeMenu}><span className={styles.navLabel}>Avis</span></a></li>
              <li><a href="#contact" onClick={closeMenu}><span className={styles.navLabel}>Contact</span></a></li>
            </ul>
          </nav>

          <a href="#contact" className={styles.navCta}>Devis gratuit</a>
        </div>
      </header>
    </>
  )
}
