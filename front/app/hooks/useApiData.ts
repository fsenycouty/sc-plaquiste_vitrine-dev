"use client"

/**
 * Données d'une route GET de l'API pour les galeries (Services, Réalisations, Avis).
 *
 * - `initialData` : données lues au build et déjà présentes dans le HTML. Affichées tout
 *   de suite, puis remplacées par la réponse de l'API si elle arrive (modifications faites
 *   depuis le build). Si l'API ne répond pas, elles restent affichées.
 * - Sans `initialData` (API injoignable au build) : chargement dans le navigateur.
 */
import { useEffect, useState } from "react"
import { apiUrl } from "../config"

export type ApiData<T> =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; data: T }

/** Renvoie l'état du chargement de `path` (ex. "/api/services") puis ses données. */
export function useApiData<T>(path: string, initialData: T | null = null): ApiData<T> {
  const [state, setState] = useState<ApiData<T>>(
    initialData === null ? { status: "loading" } : { status: "ready", data: initialData },
  )

  useEffect(() => {
    // Annule la requête si le composant disparaît avant la réponse.
    const controller = new AbortController()

    fetch(apiUrl(path), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json() as Promise<T>
      })
      .then((data) => setState({ status: "ready", data }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return
        // Données du build déjà affichées : on les garde plutôt qu'un message d'erreur.
        setState((current) => (current.status === "ready" ? current : { status: "error" }))
      })

    return () => controller.abort()
  }, [path])

  return state
}
