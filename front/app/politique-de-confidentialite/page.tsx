/**
 * Politique de confidentialité (RGPD) : données du formulaire de contact, destinataires,
 * durées de conservation, droits des visiteurs et cookies.
 */
import type { Metadata } from "next"
import LegalPage from "../components/LegalPage/LegalPage"
import { BUSINESS, HOST } from "../lib/business"

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description:
    "Comment SC Plaquiste utilise les informations envoyées par le formulaire de contact, et vos droits sur vos données.",
  alternates: { canonical: "/politique-de-confidentialite/" },
}

export default function PrivacyPolicyPage() {
  const { address } = BUSINESS
  const email = <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>

  return (
    <LegalPage title="Politique de confidentialité" updatedAt="8 décembre 2026">
      <p>
        Cette page explique quelles informations sont recueillies sur ce site, pourquoi, combien de temps
        elles sont conservées et comment exercer vos droits, conformément au règlement général sur la
        protection des données (RGPD) et à la loi « Informatique et libertés ».
      </p>

      <h2>Responsable du traitement</h2>
      <p>
        {BUSINESS.legalName}, {BUSINESS.legalForm} ({BUSINESS.name}), {address.street},{" "}
        {address.postalCode} {address.city} — {email}.
      </p>

      <h2>Données recueillies par le formulaire de contact</h2>
      <p>Lorsque vous envoyez une demande de devis ou de contact, les informations suivantes sont transmises :</p>
      <ul>
        <li>votre nom ;</li>
        <li>votre numéro de téléphone ;</li>
        <li>votre adresse e-mail ;</li>
        <li>le type de prestation choisi et votre message.</li>
      </ul>
      <p>
        <strong>Finalité :</strong> répondre à votre demande, vous recontacter et établir un devis.
        <br />
        <strong>Base légale :</strong> les mesures précontractuelles prises à votre demande (article 6.1.b du
        RGPD).
      </p>
      <p>
        Ces informations ne sont pas enregistrées dans une base de données du site : elles sont envoyées par
        e-mail à {BUSINESS.name}. Elles ne sont ni vendues, ni louées, ni utilisées pour de la publicité.
      </p>

      <h2>Destinataires et prestataires</h2>
      <p>Seul {BUSINESS.owner} a accès à vos demandes. Les prestataires techniques suivants interviennent :</p>
      <ul>
        <li>
          <strong>{HOST.name}</strong> (France) : hébergement du site et du serveur qui reçoit le formulaire ;
        </li>
        <li>
          <strong>Brevo</strong> (France) : acheminement de l&apos;e-mail contenant votre demande ;
        </li>
        <li>
          <strong>Google</strong> (messagerie Gmail) : réception et conservation de l&apos;e-mail.
        </li>
      </ul>
      <p>
        La messagerie Gmail peut conserver les e-mails aux États-Unis : ce transfert est encadré par le cadre
        de protection des données UE–États-Unis (Data Privacy Framework) ou par les clauses contractuelles
        types de la Commission européenne.
      </p>

      <h2>Durée de conservation</h2>
      <ul>
        <li>
          Demande sans suite : <strong>3 ans</strong> après le dernier échange, puis suppression.
        </li>
        <li>
          Demande suivie d&apos;un chantier : pendant la relation commerciale, puis selon les durées légales
          (10 ans pour les pièces comptables comme les devis signés et les factures).
        </li>
      </ul>

      <h2>Sécurité et protection contre le spam</h2>
      <p>
        Les échanges avec le site sont chiffrés (HTTPS). Pour limiter les envois abusifs, l&apos;adresse IP
        de l&apos;expéditeur est utilisée pour compter les demandes envoyées ; ce compteur est conservé
        15 minutes en mémoire puis effacé. Les journaux techniques de l&apos;hébergeur sont conservés selon
        sa propre politique.
      </p>

      <h2>Cookies et contenus externes</h2>
      <p>
        Le site <strong>ne dépose aucun cookie</strong> : pas de mesure d&apos;audience, pas de publicité, pas
        de réseaux sociaux intégrés. Aucun bandeau de consentement n&apos;est donc nécessaire.
      </p>
      <p>
        Pour afficher certaines images, votre navigateur les télécharge directement auprès de prestataires
        externes, qui reçoivent alors votre adresse IP :
      </p>
      <ul>
        <li>
          <strong>Cloudinary</strong> : photos des prestations, des réalisations et de la présentation ;
        </li>
        <li>
          <strong>Google</strong> : photos de profil des auteurs des avis Google affichés.
        </li>
      </ul>
      <p>
        Les liens vers Google Maps ouvrent le site de Google, soumis à sa propre politique de confidentialité.
      </p>

      <h2>Vos droits</h2>
      <p>Vous pouvez à tout moment demander :</p>
      <ul>
        <li>l&apos;accès à vos données et une copie de celles-ci ;</li>
        <li>leur rectification ou leur effacement ;</li>
        <li>la limitation du traitement ou vous y opposer ;</li>
        <li>la portabilité de vos données.</li>
      </ul>
      <p>
        Écrivez à {email} ou à l&apos;adresse postale ci-dessus. Une réponse vous sera apportée dans un délai
        d&apos;un mois. Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une
        réclamation à la CNIL (<a href="https://www.cnil.fr/fr/plaintes">www.cnil.fr/fr/plaintes</a>).
      </p>
    </LegalPage>
  )
}
