/** Mise en page commune aux pages légales (mentions légales, politique de confidentialité). */
import Link from "next/link"
import type { ReactNode } from "react"
import styles from "./LegalPage.module.css"

type LegalPageProps = {
  title: string
  /** Date de dernière mise à jour, affichée sous le titre. */
  updatedAt: string
  children: ReactNode
}

/** Affiche le titre, la date de mise à jour et le contenu d'une page légale. */
export default function LegalPage({ title, updatedAt, children }: LegalPageProps) {
  return (
    <main className={styles["legal"]} id="main-content">
      <div className={styles["legal__container"]}>
        <h1>{title}</h1>
        <p className={styles["legal__updated"]}>Dernière mise à jour : {updatedAt}</p>
        {children}
        <p className={styles["legal__back"]}>
          <Link href="/">← Retour à l&apos;accueil</Link>
        </p>
      </div>
    </main>
  )
}
