/** Pied de page partagé : identité du site, liens de navigation et mentions. */
import Link from "next/link"
import styles from "./Footer.module.css"
import Image from "next/image"

/** Affiche les liens de pied de page et les informations légales. */
export default function Footer() {
  return (
    <footer>
      <div className={styles.footerNavigation}>
        <div className={styles.footerNavigationContainer}>
          <div className={styles.footerBrand}>
            <Link href="/" className={styles.logo} aria-label="SC Plaquiste — retour à l'accueil">
              <span className={styles.logoBadge}>
                <Image src="/logo.png" alt="Logo SC Plaquiste — Plaquiste, Jointeur, Isolation" width={48} height={48} />
              </span>
            </Link>
            <strong>SC&nbsp;Plaquiste</strong>
          </div>
          <nav aria-label="Navigation du pied de page">
            <ul className={styles.footerLinks}>
              <li><Link href="/#about">À propos</Link></li>
              <li>
                <Link href="/#commitments" aria-label="Voir les engagements">
                  <span className={styles.labelLong}>Engagements</span>
                  <span className={styles.labelShort}>Atouts</span>
                </Link>
              </li>
              <li><Link href="/#services">Services</Link></li>
              <li>
                <Link href="/#projects" aria-label="Voir les réalisations">
                  <span className={styles.labelLong}>Réalisations</span>
                  <span className={styles.labelShort}>Projets</span>
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
      <div className={styles.footerBottom}>
        <div className={styles.footerBottomContainer}>
          <span>© SC&nbsp;Plaquiste</span>
          <span className={styles.legalLinks}>
            <Link href="/mentions-legales/">Mentions légales</Link>
            <span aria-hidden="true">·</span>
            <Link href="/politique-de-confidentialite/">Politique de confidentialité</Link>
          </span>
        </div>
      </div>
    </footer>
  )
}
