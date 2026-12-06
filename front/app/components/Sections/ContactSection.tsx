/** Composant de section : présente les coordonnées et le formulaire. */
import ContactForm from "./ContactForm"
import styles from "./ContactSection.module.css"

/** Affiche les coordonnées et le formulaire de demande de devis. */
export default function ContactSection() {
  return (
    <section className={styles["contact"]} id="contact" aria-labelledby="contact-title">
      <div className={styles["container"]}>
        <div className={styles["section-heading"]}>
          <h2 id="contact-title">Contact</h2>
          <span className={styles["section-divider"]} aria-hidden="true"></span>
          <p className={styles["contact__lead"]}>Vous souhaitez obtenir un devis ou échanger sur votre projet ?<br />Contactez-moi.</p>
        </div>
        <div className={styles["contact__content"]}>
          <div className={styles["contact__details"]}>
            <article>
              <h3>Téléphone</h3>
              <p><a href="tel:0668816688">06 68 81 66 88</a></p>
            </article>
            <article>
              <h3>E-mail</h3>
              <p><a href="mailto:scplaquiste64@gmail.com">scplaquiste64@gmail.com</a></p>
            </article>
            <article>
              <h3>Zone d&apos;intervention</h3>
              <p>Pyrénées-Atlantiques (64)<br />&amp; Landes (40)</p>
            </article>
            <article>
              <h3>Horaires</h3>
              <p>Lun–Ven, 8h–12h &amp; 13h–18h</p>
            </article>
          </div>

          <ContactForm />
        </div>
      </div>
    </section>
  )
}
