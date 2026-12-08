# Carnet de bord — SC Plaquiste

## 2026-12-08

### Travail réalisé

**Hébergement : deux VPS OVH**

- Abandonné O2switch : la prod et la préprod tournent chacune sur un VPS OVH,
  avec Docker (`compose.yaml` : PostgreSQL, API, Caddy). Gardé l'API Express :
  elle servira aussi le futur dashboard, et le site reste statique.
- Ajouté `api/Dockerfile` (crée les tables au démarrage) et `front/Dockerfile`
  (build du site puis Caddy). Caddy sert le site, transmet `/api/*` à l'API et
  gère le HTTPS ; le site et l'API partagent la même adresse.
- Le build du site lit l'API du serveur (`API_BUILD_URL`, 127.0.0.1) : les
  données restent écrites dans le HTML, sans dépendre du DNS.
- Préprod : mot de passe (Caddy), `noindex` (en-tête, balise meta et
  `robots.txt`) ; seul `NEXT_PUBLIC_SITE_ENV=prod` est indexable (démo Render :
  `demo`).
- Ajouté `deploy/deploy.sh` (mise à jour, `--seed` pour les listes),
  `deploy/backup.sh` (sauvegarde quotidienne, 14 jours) et les modèles
  `deploy/prod.env.example` et `deploy/preprod.env.example`.
- Pages légales : hébergeur OVH SAS à la place d'O2switch.
- Testé la pile en local (préprod sur `localhost`) : mot de passe demandé,
  données dans le HTML, `/api` via Caddy, page 404 ; configuration Caddy de la
  prod validée.
- Supprimé les fichiers `Zone.Identifier` de Windows dans `.git` (références
  invalides signalées par Git).

- Remplacé Resend par **Brevo** pour l’envoi des demandes de contact : appel
  direct de l’API d’envoi transactionnel avec `fetch` (dépendance `resend`
  retirée), variables `BREVO_API_KEY`, `MAIL_FROM`, `MAIL_FROM_NAME` et
  `MAIL_TO`, délai de 10 s, réponse 503 avec un message utile si Brevo refuse
  l’envoi ou ne répond pas.
- Tests : envoi accepté (expéditeur, destinataire, « Répondre » vers le
  visiteur), refus de Brevo et Brevo injoignable.
- Politique de confidentialité mise à jour : Brevo (France) à la place de
  Resend (États-Unis) ; seul Gmail reste concerné par un transfert hors UE.

### À poursuivre

- Créer le compte Brevo, authentifier le domaine d’envoi (DNS : code Brevo,
  DKIM, DMARC) et renseigner `BREVO_API_KEY`, `MAIL_FROM` et `MAIL_TO`.
- Commander les deux VPS OVH, choisir le nom de domaine, régler les DNS (domaine
  et `www` vers la prod, `preprod` vers la préprod), puis suivre « Préparer un
  VPS » dans le README.
- Créer la branche `develop` (suivie par la préprod).
- Restreindre la clé Google Places aux IP des deux VPS (après l’avoir régénérée).
- Copier les sauvegardes de la base hors du VPS de prod (stockage OVH ou autre).
- La mise en production chez O2switch notée le 6 décembre est remplacée par les VPS.

## 2026-12-06

### Travail réalisé

**Interface du site vitrine**

- Rendu le site accessible depuis le mobile sur le réseau local pendant
  `npm run dev` (WSL en réseau `mirrored`, port 3000 ouvert, `allowedDevOrigins`).
- Ajouté un bouton de retour en haut de page, visible après un peu de défilement.
- Corrigé l’arrivée des liens du menu sur les titres : `scroll-padding-top`
  sous l’en-tête collant, et animation d’apparition terminée plus tôt sur mobile.
- Réduit l’en-tête au défilement (logo, marges, menu) avec un fond translucide
  flouté ; la hauteur perdue est compensée pour que la page ne saute pas.
- Agrandi le texte du menu et ajouté un remplissage de couleur de gauche à
  droite au survol.
- Animé au survol les boutons, les cartes et les liens du pied de page (sauf la
  section « À propos » et le formulaire), seulement sur les appareils avec souris.
- Stylisé le sélecteur du formulaire (flèche, survol, options lisibles).
- Agrandi le logo dans son cercle pour réduire les marges blanches de l’image.

**Formulaire de contact**

- Ajouté la route `POST /api/contact` : `contact.router` monté dans
  `index.router`, validation par un schéma Zod et un middleware générique
  (Joi retiré), limite de 5 envois par quart d’heure et par IP, champ piège
  anti-robots, envoi de l’e-mail avec Resend (affiché dans la console tant
  qu’aucune vraie clé n’est configurée).
- Centralisé les erreurs de l’API en JSON et ajouté une réponse 404.
- Relié le formulaire du site à l’API, avec les messages d’envoi, de
  confirmation et d’erreur.
- Comparé Nodemailer et Resend : Resend suffit, Nodemailer ne servirait qu’à
  envoyer par le SMTP d’O2switch à la place.

**Avis Google**

- Ajouté la route `GET /api/reviews` (Google Places API New), sur le modèle de
  peigne-et-blabla : 3 avis les plus récents, texte original, variables
  `GOOGLE_API_KEY` et `PLACE_ID`.
- Limité les appels à Google à un par jour : cache en mémoire et en base
  (table `google_reviews_cache`, script `npm run db:create`), conservé après un
  redémarrage. Les derniers avis connus restent affichés si Google ou la base
  sont indisponibles.
- Affiché la note globale, les avis et le lien vers Google Maps dans le
  carrousel ; flèches du carrousel des avis fonctionnelles.
- Vérifié l’affichage avec la vraie fiche (5,0 / 5, 6 avis) et le SQL sur un
  PostgreSQL local.
- Affiché tous les avis renvoyés par Google (5 au plus, limite de l’API) au lieu
  de 3, y compris ceux sans commentaire, placés après les avis commentés ; le
  lien « Voir tous les avis sur Google Maps » donne accès aux autres.

**Photos et réalisations**

- Créé la table `projects` (titre, prestation, photo Cloudinary, ordre) et la
  route `GET /api/projects` ; liste de départ dans `data/seed_projects.sql`
  (`npm run db:seed`), en attendant le dashboard.
- Relié la galerie Réalisations à l’API : photos Cloudinary recadrées en 4:3
  pour remplir les cartes, au format et à la taille adaptés à l’écran ; message
  « Les photos de mes chantiers arrivent bientôt » si la liste est vide ou
  l’API injoignable.
- Ajouté la photo de la section À propos. Choix : son identifiant Cloudinary
  reste dans le code (pas d’API), la photo est dans le HTML dès le build et ne
  dépend pas de l’API. À passer par l’API seulement si l’artisan doit la changer
  depuis le dashboard.
- Ajouté 6 photos avant/après temporaires (compte Cloudinary `y0c4asbi`) :
  3 sur les cartes Cloisons, Faux plafonds et Jointoiement (identifiants dans le
  code), 3 dans les Réalisations (base). Les montages en hauteur sont coupés par
  le recadrage : préférer des montages côte à côte ou des photos simples.
- Aligné la couleur du titre des Réalisations sur celle des autres sections.
- Défini le fonctionnement prévu avec le dashboard : envoi des photos du
  téléphone directement à Cloudinary (signé par l’API), Public ID enregistré en
  base, suppression côté serveur.

**Prestations via l’API et référencement**

- Passé la section « La gamme de services » par l’API : table `services`
  (titre, texte avec `**gras**`, photo facultative, ordre), route
  `GET /api/services`, liste de départ dans `data/seed_services.sql`. Les cartes
  sans photo gardent le cadre d’attente ; message avec le téléphone si l’API est
  injoignable. Seule la photo d’À propos reste dans le code.
- Clarifié le rendu avec Next : en export statique, les composants serveur ne
  s’exécutent qu’au build (pas de serveur en production).
- Choisi l’option « données écrites au build » plutôt qu’un serveur Next (lent
  au réveil et gourmand en mémoire sur le mutualisé) : les sections Services,
  Réalisations et Avis lisent l’API pendant le build (`fetchAtBuild`) et
  écrivent les données dans le HTML ; les galeries (`useApiData`) les affichent
  tout de suite puis les rafraîchissent depuis l’API.
- Build réussi même sans API (repli sur le chargement dans le navigateur) ;
  délai de génération des pages relevé à 180 s (réveil de l’API Render).
- Vérifié avec une fausse API : données présentes dans le HTML et conservées à
  l’affichage quand l’API est coupée.

**Référencement local et pages légales**

- Ajouté le titre, la description, l’adresse canonique et l’aperçu de partage
  (Open Graph, image Cloudinary 1200 × 630), les données structurées
  `HomeAndConstructionBusiness` (coordonnées, zone, horaires), `sitemap.xml` et
  `robots.txt` ; adresse du site dans `NEXT_PUBLIC_SITE_URL`.
- Créé les pages Mentions légales et Politique de confidentialité à partir de la
  fiche de l’entreprise (EI, SIRET, TVA, RNE, adresse à Mourenx), réunie dans
  `front/app/lib/business.ts` ; liens du pied de page reliés.
- Cookies : le site n’en dépose aucun, donc pas de bandeau. Police Poppins
  désormais servie par le site (`next/font`) au lieu de Google Fonts, pour ne
  pas transmettre l’adresse IP des visiteurs à Google.
- Liens du menu et du pied de page en `/#section` (avec `next/link`) pour
  fonctionner depuis les pages légales.

**Démo en ligne (Render)**

- Écrit `render.yaml` (site statique `noindex`, API et PostgreSQL gratuits) :
  l’API crée les tables et recharge les prestations et les réalisations à
  chaque démarrage.
- Mis la démo en ligne pour la montrer à l’artisan ; chaque push sur `main` la
  met à jour.
- Vérifié la section Services sur la démo : prestations d’abord absentes du
  HTML (site construit avant la mise à jour de l’API), présentes après un
  nouveau déploiement du site.
- Avis d’abord absents sur Render : Google refusait les appels venant de Render
  à cause de la restriction de la clé par adresse IP. Restriction d’application
  retirée (« Aucune »), restriction à Places API (New) conservée.

**Organisation du code**

- Factorisé les trois galeries (Services, Réalisations, Avis) dans un composant
  `Carousel` partagé : flèches actives partout, désactivées au début et à la fin,
  masquées quand toutes les cartes sont visibles ; styles en double supprimés.
- Regroupé les types de l’API dans `api/src/@types/index.d.ts`.
- Créé `shared/types` pour les types échangés entre l’API et le front (alias
  `@shared/*`), et vérifié le schéma Zod du contact contre ces types.
- Centralisé les variables d’environnement de l’API dans `api/src/config.ts`,
  validé par Zod au démarrage (valeurs d’exemple traitées comme absentes, Resend
  obligatoire en production).
- Créé `front/app/config.ts` : `apiUrl()` reprend l’adresse du site en
  développement, ce qui corrige les avis absents sur l’ordinateur (Windows ne
  joint pas sa propre IP réseau) tout en gardant le mobile fonctionnel.
- Utilisé les erreurs de `lib/errors.ts` dans le service mail : un échec de
  Resend renvoie une 503 avec un message utile au visiteur.
- Remplacé `create-tables.ts` par `run-sql.ts` (un ou plusieurs fichiers),
  commun à `db:create` et `db:seed`.
- Limité à 5 s l’attente de connexion à PostgreSQL : base arrêtée, l’API
  répond par une erreur au lieu de rester bloquée (constaté quand la base
  Docker s’est arrêtée).
- Corrigé une erreur HTML : étoiles des avis en `<span>` (plus de `<div>` dans un `<p>`).

**Hébergement**

- Choisi l’offre mutualisée d’O2switch pour le site, l’API et le futur
  dashboard (décision et contraintes notées dans le README).
- Choisi PostgreSQL chez O2switch pour la base de production, à la place de
  Neon ; base PostgreSQL locale (Docker) pour le développement.
- Branché l’API sur la base de développement Docker (`_docker-bdd`, base
  `sc_plaquiste`), créé la table `google_reviews_cache` et vérifié que les avis
  Google y sont enregistrés.

### Points d’attention

- La clé Google Places est apparue en clair dans une session de travail : la
  régénérer dans Google Cloud par précaution.
- La clé n’est plus restreinte par adresse IP (pour la démo Render) : à la mise
  en production, la restreindre à l’IP du serveur O2switch.
- Démo Render : le formulaire n’envoie pas d’e-mail (les demandes restent dans
  les journaux de Render), l’API met jusqu’à une minute à se réveiller, et la
  base gratuite expire vers le 5 janvier 2027 (30 jours).
- Démo Render : le site et l’API se déploient en même temps. Si le build du
  site passe avant le redémarrage de l’API, les nouvelles données ne sont pas
  dans le HTML (le navigateur les charge quand même) : relancer un « Manual
  Deploy » du site.
- Google ne voit les modifications de contenu qu’après un nouveau build du site.
- Les mentions légales publient l’adresse du siège (19 rue de la Barthe,
  Mourenx), obligatoire pour un entrepreneur individuel : passer par une
  domiciliation si l’artisan ne veut pas publier son adresse personnelle.
- Les pages légales nomment O2switch comme hébergeur (production) ; la démo,
  elle, est hébergée par Render.
- L’API Google Places ne renvoie que 5 avis : la fiche en compte 6. Tous les
  avis seraient accessibles avec l’API Google Business Profile (accès à
  demander à Google, compte de l’artisan).

### À poursuivre

- Remplacer les photos temporaires par les vraies photos de chantier (Public ID
  dans `data/seed_services.sql`, `data/seed_projects.sql` et `AboutSection.tsx`) et
  ajouter les photos des cartes Ratissage, Mur crépi intérieur et Isolation.
- Choisir un médiateur de la consommation (obligatoire pour les clients
  particuliers) et le renseigner dans `business.ts` ; faire relire les pages
  légales par l’artisan (adresse publiée, durées de conservation).
- Mentionner l’assurance décennale (assureur, zone couverte) si l’artisan le
  souhaite (obligatoire sur les devis et factures).
- Demander à l’artisan ses informations pour la mise en ligne : nom de domaine
  souhaité, vraies photos, médiateur, relecture des pages légales.
- Mise en production chez O2switch : nom de domaine, base PostgreSQL créée dans
  le cPanel (`npm run db:create` puis `npm run db:seed`), API via « Setup
  Node.js App », envoi de `front/out/`, HTTPS, `NEXT_PUBLIC_SITE_URL` et
  `CORS_ORIGIN` sur le domaine, clé Google régénérée et restreinte à l’IP du
  serveur.
- Dashboard : connexion, envoi signé vers Cloudinary, ajout, modification et
  suppression des prestations et des réalisations, puis nouveau build du site
  lancé automatiquement (hook de déploiement) pour le référencement.

## 2026-10-20

### Travail réalisé

- Intégré les sections principales, le Header et le Footer à partir de la
  maquette HTML validée.
- Ajouté les styles responsives dans les CSS Modules pour adapter les sections,
  le menu et le pied de page aux petits et grands écrans.
- Relié le bouton burger à l’ouverture et à la fermeture du menu mobile, et
  configuré les liens d’ancrage vers les sections de la page.
- Placé les sections dans la page d’accueil et le Header et le Footer dans le
  layout racine.
- Ajouté le lien « Aller au contenu » et relié sa cible à l’élément `main`.
- Corrigé le chemin du logo pour son affichage dans le Header et le Footer.

### À poursuivre

- Comparer l’affichage complet à la maquette sur mobile et ordinateur, puis
  corriger les éventuels écarts visuels.

## 2026-10-17

### Travail réalisé

- Initialisé le projet SC Plaquiste avec un front Next.js et une API Express.
- Nettoyé le front des contenus et ressources de démonstration générés par Next.js ;
  remplacé la page d'accueil par une base minimale.
- Vérifié le front avec ESLint, TypeScript et le build statique. Confirmé que la
  page locale affiche SC Plaquiste.
- Préparé une base HTML sémantique et son CSS mobile-first à partir de la maquette
  validée, pour faciliter la création progressive des composants React.
- Retiré la marge intérieure du conteneur principal afin que la section d'accueil
  puisse occuper toute la largeur sur mobile.
- Adapté le CSS du Hero en mobile-first : badges défilants sur petit écran et
  affichage centré sans défilement horizontal à partir de 48rem.

### À poursuivre

- Découper la base HTML en composants React et intégrer les sections dans le front.
