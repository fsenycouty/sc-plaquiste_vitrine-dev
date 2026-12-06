# Carnet de bord — SC Plaquiste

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

**Réalisations**

- Créé la table `projects` (titre, prestation, photo Cloudinary, ordre) et la
  route `GET /api/projects` ; liste de départ dans `data/seed_projects.sql`
  (`npm run db:seed`), en attendant le dashboard.
- Relié la galerie Réalisations à l'API : photos Cloudinary recadrées en 4:3,
  au format et à la taille adaptés à l'écran ; message « Les photos de mes
  chantiers arrivent bientôt » si la liste est vide ou l'API injoignable.

- Ajouté la photo de la section À propos, servie par Cloudinary. Choix : son
  identifiant reste dans le code (pas d'API) ; la photo est dans le HTML dès le
  build et ne dépend pas de l'API. À passer par l'API seulement si l'artisan
  doit la changer depuis le dashboard.

- Ajouté 6 photos avant/après temporaires sur Cloudinary : 3 sur les cartes
  Cloisons, Faux plafonds et Jointoiement (identifiants dans le code), 3 dans
  les Réalisations (base). Les photos sont recadrées pour remplir les cartes :
  les montages en hauteur n'y montrent qu'une partie (préférer des montages
  côte à côte ou des photos simples).

**Démo**

- Préparé `render.yaml` pour une démo sur Render (site statique, API et
  PostgreSQL gratuits) afin de montrer l'avancement à l'artisan ; procédure
  dans le README.

**Organisation du code**

- Factorisé les trois galeries (Services, Réalisations, Avis) dans un composant
  `Carousel` partagé : flèches actives partout, désactivées au début et à la fin,
  masquées quand toutes les cartes sont visibles ; styles en double supprimés.
- Regroupé les types de l’API dans `api/src/@types/index.d.ts`.
- Créé `shared/types` pour les types échangés entre l’API et le front (alias
  `@shared/*`), et vérifié le schéma Zod du contact contre ces types.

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
  régénérer dans Google Cloud par précaution, et la restreindre à Places API
  (New) et à l’adresse IP du serveur.

### À poursuivre

- Créer la base PostgreSQL dans le cPanel d’O2switch au moment de la mise en
  production, puis y lancer `npm run db:create`.
- Configurer Resend : clé API, domaine vérifié et `MAIL_FROM`.
- Déposer les photos temporaires sur Cloudinary, reporter leurs « Public ID »
  dans `data/seed_projects.sql` et renseigner le nom du compte Cloudinary dans
  `front/.env.local` ; les remplacer par les vraies photos de chantier.
- Rédiger les mentions légales et la politique de confidentialité (le
  formulaire collecte des données personnelles).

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
