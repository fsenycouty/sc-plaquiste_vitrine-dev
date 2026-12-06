/**
 * Mentions légales (loi pour la confiance dans l'économie numérique, art. 6) :
 * éditeur, hébergeur et informations sur l'entreprise.
 */
import Link from "next/link"
import type { Metadata } from "next"
import LegalPage from "../components/LegalPage/LegalPage"
import { BUSINESS, HOST } from "../lib/business"

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Mentions légales du site SC Plaquiste : éditeur, hébergeur et informations sur l'entreprise.",
  alternates: { canonical: "/mentions-legales/" },
}

export default function LegalNoticePage() {
  const { address } = BUSINESS

  return (
    <LegalPage title="Mentions légales" updatedAt="6 décembre 2026">
      <h2>Éditeur du site</h2>
      <p>
        Le site <strong>{BUSINESS.name}</strong> est édité par <strong>{BUSINESS.legalName}</strong>,{" "}
        {BUSINESS.legalForm}, exerçant sous le nom commercial {BUSINESS.name}.
      </p>
      <ul>
        <li>Adresse : {address.street}, {address.postalCode} {address.city}, France</li>
        <li>Téléphone : <a href={`tel:${BUSINESS.phoneInternational}`}>{BUSINESS.phone}</a></li>
        <li>E-mail : <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a></li>
        <li>SIREN : {BUSINESS.siren} — SIRET : {BUSINESS.siret}</li>
        <li>Immatriculation : {BUSINESS.registration}</li>
        <li>N° de TVA intracommunautaire : {BUSINESS.vatNumber}</li>
        <li>Activité : {BUSINESS.activity}</li>
      </ul>
      <p>Directeur de la publication : {BUSINESS.owner}.</p>

      <h2>Hébergement</h2>
      <p>
        Le site et ses services sont hébergés par <strong>{HOST.name}</strong>, {HOST.address} — téléphone :{" "}
        {HOST.phone} — <a href={HOST.url}>{HOST.url.replace("https://", "")}</a>.
      </p>
      <p>
        Les photos sont hébergées par Cloudinary ; les avis affichés proviennent de la fiche Google de
        l&apos;entreprise.
      </p>

      {BUSINESS.consumerMediator && (
        <>
          <h2>Médiation de la consommation</h2>
          <p>
            Conformément aux articles L.612-1 et suivants du Code de la consommation, en cas de litige non
            résolu directement avec l&apos;entreprise, le client consommateur peut recourir gratuitement au
            médiateur de la consommation : <strong>{BUSINESS.consumerMediator.name}</strong> —{" "}
            <a href={BUSINESS.consumerMediator.url}>{BUSINESS.consumerMediator.url.replace("https://", "")}</a>.
          </p>
        </>
      )}

      <h2>Propriété intellectuelle</h2>
      <p>
        Les textes, photos, logo et éléments graphiques du site appartiennent à {BUSINESS.legalName} ou sont
        utilisés avec l&apos;autorisation de leurs auteurs. Toute reproduction, même partielle, sans autorisation
        écrite préalable est interdite.
      </p>

      <h2>Données personnelles et cookies</h2>
      <p>
        Le traitement des informations envoyées par le formulaire de contact est décrit dans la{" "}
        <Link href="/politique-de-confidentialite/">politique de confidentialité</Link>. Le site ne dépose aucun
        cookie de mesure d&apos;audience ou de publicité.
      </p>

      <h2>Responsabilité</h2>
      <p>
        Les informations du site sont fournies à titre indicatif et peuvent évoluer. Les prix et les délais
        sont précisés dans le devis établi pour chaque chantier. Les liens vers des sites externes (Google
        Maps notamment) sont proposés pour information : {BUSINESS.name} n&apos;est pas responsable de leur
        contenu.
      </p>
    </LegalPage>
  )
}
