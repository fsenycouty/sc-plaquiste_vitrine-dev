/**
 * Informations sur l'entreprise, utilisées par les mentions légales, la politique de
 * confidentialité et les données structurées pour Google (une seule source à tenir à jour).
 * Source : registre national des entreprises (fiche SIREN 917 810 095).
 */

export const BUSINESS = {
  name: "SC Plaquiste",
  legalName: "Christopher Seny-Couty",
  legalForm: "entrepreneur individuel (EI)",
  owner: "Christopher Seny-Couty",
  siren: "917 810 095",
  siret: "917 810 095 00021",
  vatNumber: "FR34917810095",
  registration: "Registre national des entreprises (RNE)",
  activity: "Travaux de plâtrerie (code APE 4331Z)",
  address: {
    street: "19 rue de la Barthe",
    postalCode: "64150",
    city: "Mourenx",
    region: "Nouvelle-Aquitaine",
    country: "FR",
  },
  phone: "06 68 81 66 88",
  phoneInternational: "+33668816688",
  email: "scplaquiste64@gmail.com",
  openingHours: "Lundi au vendredi, 8 h – 12 h et 13 h – 18 h",
  areaServed: ["Pyrénées-Atlantiques", "Landes"],
  /**
   * Médiateur de la consommation (obligatoire pour un artisan qui travaille pour des
   * particuliers) : nom et site web du médiateur choisi. La rubrique s'affiche dès qu'il est renseigné.
   */
  consumerMediator: null as { name: string; url: string } | null,
}

/** Hébergeur du site et de l'API en production. */
export const HOST = {
  name: "O2switch",
  address: "222-224 boulevard Gustave Flaubert, 63000 Clermont-Ferrand, France",
  phone: "04 44 44 60 40",
  url: "https://www.o2switch.fr",
}
