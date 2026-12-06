"use client"

/** Formulaire de demande de devis : envoie la demande à l'API et affiche le résultat. */
import { useState, type FormEvent } from "react"
import type { ApiError, Service } from "@shared/types"
import { apiUrl } from "../../config"
import styles from "./ContactSection.module.css"

type Status =
  | { state: "idle" }
  | { state: "sending" }
  | { state: "success" }
  | { state: "error"; message: string }

const SERVICES: Service[] = [
  "Cloisons & doublage",
  "Faux plafonds",
  "Jointoiement",
  "Ratissage",
  "Mur crépi intérieur",
  "Isolation",
  "Autre / je ne sais pas encore",
]

/**
 * Numéro français (fixe ou mobile), avec ou sans +33 / 0033 et séparateurs (espace, point, tiret).
 * Même règle que le schéma Zod de l'API, qui fait la vérification définitive.
 */
const FRENCH_PHONE_PATTERN = String.raw`\s*(?:(?:\+|00)33\s?(?:\(0\))?\s?|0)[1-9](?:[\s.\-]?\d{2}){4}\s*`

const NETWORK_ERROR =
  "La demande n'a pas pu être envoyée. Vérifiez votre connexion ou appelez le 06 68 81 66 88."

/** Affiche le formulaire et gère l'envoi vers POST /api/contact. */
export default function ContactForm() {
  const [status, setStatus] = useState<Status>({ state: "idle" })

  /** Envoie les champs du formulaire à l'API, puis vide le formulaire en cas de succès. */
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    setStatus({ state: "sending" })

    try {
      const response = await fetch(apiUrl("/api/contact"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      })

      if (!response.ok) {
        const body: ApiError | null = await response.json().catch(() => null)
        setStatus({ state: "error", message: body?.error ?? NETWORK_ERROR })
        return
      }

      form.reset()
      setStatus({ state: "success" })
    } catch {
      setStatus({ state: "error", message: NETWORK_ERROR })
    }
  }

  const isSending = status.state === "sending"

  return (
    <form aria-labelledby="contact-form-title" onSubmit={handleSubmit}>
      <h2 id="contact-form-title" className="visually-hidden">Formulaire de demande de devis</h2>
      <div className={styles["form-field"]}>
        <label htmlFor="full-name">Votre nom</label>
        <input type="text" id="full-name" name="fullName" autoComplete="name" minLength={2} maxLength={100} required />
      </div>
      <div className={styles["form-field"]}>
        <label htmlFor="phone">Votre numéro</label>
        <input
          type="tel"
          id="phone"
          name="phone"
          autoComplete="tel"
          pattern={FRENCH_PHONE_PATTERN}
          maxLength={25}
          title="Numéro français, par exemple 06 12 34 56 78 ou +33 6 12 34 56 78"
          aria-describedby="phone-hint"
          required
        />
        <p id="phone-hint" className={styles["form-hint"]}>Exemple : 06 12 34 56 78 ou +33 6 12 34 56 78</p>
      </div>
      <div className={styles["form-field"]}>
        <label htmlFor="email">Votre email</label>
        <input type="email" id="email" name="email" autoComplete="email" maxLength={254} required />
      </div>
      <div className={styles["form-field"]}>
        <label htmlFor="service">Type de prestation</label>
        <select id="service" name="service">
          {SERVICES.map((service) => (
            <option key={service}>{service}</option>
          ))}
        </select>
      </div>
      <div className={styles["form-field"]}>
        <label htmlFor="message">Votre message</label>
        <textarea id="message" name="message" rows={4} minLength={10} maxLength={3000} required></textarea>
      </div>

      {/* Champ piège pour les robots : masqué aux visiteurs et aux lecteurs d'écran. */}
      <div className={styles["form-trap"]} aria-hidden="true">
        <label htmlFor="website">Ne pas remplir</label>
        <input type="text" id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <button type="submit" className={`${styles["button"]} ${styles["button-light"]}`} disabled={isSending}>
        {isSending ? "Envoi en cours…" : "Envoyer ma demande"}
      </button>

      <p
        className={`${styles["form-confirmation"]} ${status.state === "error" ? styles["form-confirmation--error"] : ""}`}
        role="status"
        aria-live="polite"
      >
        {status.state === "success" && "Merci ! Votre demande a bien été envoyée. Je vous recontacte rapidement."}
        {status.state === "error" && status.message}
      </p>
    </form>
  )
}
