# SC plaquiste — site vitrine et dashboard

Site vitrine pour présenter l'activité de Christopher, recueillir des demandes
de contact et de devis, et valoriser ses réalisations. Une seconde phase
prévoit un dashboard privé, conçu comme une **PWA installable sur mobile**.

## Informations artisan

| Information                           | Détail                                                    |
| ------------------------------------- | --------------------------------------------------------- |
| **Nom commercial**                    | SC plaquiste                                              |
| **Artisan**                           | Christopher                                               |
| **Activités**                         | Plaquiste, jointeur et isolation                          |
| **Zone d'intervention**               | Pyrénées-Atlantiques et Landes                            |
| **Téléphone**                         | 06 68 81 66 88                                            |
| **E-mail de contact et de réception** | [scplaquiste64@gmail.com](mailto:scplaquiste64@gmail.com) |

## Ressources de conception

- [Maquette HTML](./_docs/conception/ui/maquette-sc-plaquiste.html) — base de travail pour la
  conception et l'intégration du site.
- [Base HTML](./_docs/conception/integration/base-site-vitrine.html) et [CSS](./_docs/conception/integration/base-site-vitrine.css) — structure statique à découper en composants React.

## Fonctionnalités

### Site vitrine — en cours

- Maquette approuvée (`_docs/conception/ui/`) intégrée : sections, menu, animations.
- Formulaire de contact relié à l'API (validation Zod, envoi par Brevo).
- Avis Google affichés depuis l'API, avec un appel à Google par jour au plus.
- Prestations et réalisations chargées depuis l'API, photos hébergées sur Cloudinary
  (photos temporaires en attendant les vraies photos de chantier).
- Mentions légales et politique de confidentialité (`/mentions-legales/`,
  `/politique-de-confidentialite/`), informations de l'entreprise centralisées dans
  `front/app/lib/business.ts`. Médiateur de la consommation à renseigner.
- Référencement local : titre et description, aperçus de partage (Open Graph),
  données structurées `HomeAndConstructionBusiness`, `sitemap.xml` et `robots.txt`.
  En production, renseigner `NEXT_PUBLIC_SITE_URL` avec l'adresse du site.
- Aucun cookie (pas de mesure d'audience) : pas de bandeau de consentement. La
  police est servie par le site (pas d'appel à Google Fonts).

### Phase 2 — Dashboard PWA

- Dashboard privé installable depuis le navigateur sur téléphone.
- Gestion des photos et des réalisations.
- Calculateur de fournitures.

Le dashboard est prévu comme une **Progressive Web App (PWA)**. Une application
native séparée n'est pas dans le périmètre actuel.

## Stack envisagée

- **Front** : Next.js, React et TypeScript, avec export statique.
- **API** : Node.js, Express et TypeScript.
- **Base de données** : PostgreSQL, dans un conteneur Docker sur chaque VPS et
  en local (Docker) pour le développement.
- **Photos** : Cloudinary ; l'ajout initial des photos à la galerie est manuel.
- **E-mails** : Brevo (service français, API d'envoi transactionnel) pour envoyer
  les demandes du formulaire à `scplaquiste64@gmail.com`.
- **Avis** : Google Places API (New), sous réserve de configurer et protéger la
  clé selon son usage côté serveur ou navigateur.
- **Hébergement** : deux VPS OVH, un pour la production et un pour la préproduction (voir ci-dessous).

## Référencement : données de l'API écrites au build

Le site est exporté en statique (`output: 'export'`) : aucun serveur Next en
production. Pour que Google lise les prestations, les réalisations et les avis :

- **au build**, les sections (`ServiceSection`, `ProjectSection`, `ReviewSection`,
  composants serveur) lisent l'API et écrivent les données dans le HTML
  (`front/app/lib/fetchAtBuild.ts`) ;
- **dans le navigateur**, les galeries affichent ces données tout de suite, puis
  les remplacent par la réponse de l'API si elle a changé depuis le build
  (`front/app/hooks/useApiData.ts`).

Si l'API ne répond pas pendant le build, celui-ci réussit quand même : les
galeries chargent alors leurs données dans le navigateur. Une modification faite
depuis le dashboard est donc visible tout de suite par les visiteurs, et par
Google après le build suivant (à relancer après les changements importants).

## Hébergement : deux VPS OVH (prod et préprod)

**Décision** : le site, l'API et la base tournent dans Docker sur deux VPS OVH
identiques. Seul le fichier `.env` de chaque VPS change.

| Environnement | Branche Git | Adresse (exemple)        | Accès                              |
| ------------- | ----------- | ------------------------ | ---------------------------------- |
| Production    | `main`      | `https://sondomaine.fr`         | public, indexé par Google          |
| Préproduction | `develop`   | `https://preprod.sondomaine.fr` | mot de passe, exclu de Google      |

On valide une modification en préprod (branche `develop`), puis on la fusionne
dans `main` pour la mettre en production.

**Sur chaque VPS** (`compose.yaml`) :

- `db` : PostgreSQL 17, données dans un volume Docker, jamais exposé sur Internet.
- `api` : l'API Express (`api/Dockerfile`). Au démarrage, elle crée les tables
  manquantes. Elle n'est joignable que depuis le serveur (`127.0.0.1:4000`).
- `web` : Caddy (`front/Dockerfile`) sert l'export statique du site, transmet
  `/api/*` à l'API et gère le HTTPS (certificats Let's Encrypt automatiques).
  Le site et l'API partagent donc la même adresse : pas de sous-domaine `api.`.

Le site est construit sur le VPS **après** le démarrage de l'API : le build lit
l'API par `127.0.0.1:4000` et écrit les prestations, réalisations et avis dans
le HTML (référencement). Chaque déploiement relance ce build.

Différences de la préprod (`DEPLOY_ENV=preprod`, voir `deploy/caddy/env/`) :
mot de passe demandé par le navigateur, en-tête `X-Robots-Tag: noindex`,
`robots.txt` qui interdit tout et balise `<meta name="robots" content="noindex">`.
Seul `NEXT_PUBLIC_SITE_ENV=prod` rend le site indexable. Les demandes de contact
de la préprod partent par Brevo vers l'adresse du développeur (`MAIL_TO`).

### Préparer un VPS (une fois par serveur)

1. Commander le VPS (Debian ou Ubuntu), se connecter en SSH avec une clé, créer
   un utilisateur `deploy` et désactiver la connexion SSH par mot de passe.
2. Pare-feu : n'ouvrir que les ports 22, 80 et 443 (`ufw allow OpenSSH`,
   `ufw allow 80,443/tcp`, `ufw allow 443/udp`, `ufw enable`).
3. Installer Docker (dépôt officiel de Docker) et ajouter `deploy` au groupe `docker`.
4. DNS chez le registraire : enregistrement `A` du domaine (et de `www` en prod)
   vers l'IP du VPS de prod ; `preprod` vers l'IP du VPS de préprod.
5. Cloner le dépôt et choisir la branche :

   ```bash
   git clone <url-du-depot> sc-plaquiste
   ```

   ```bash
   cd sc-plaquiste && git switch develop
   ```

   (`develop` en préprod ; rester sur `main` en prod.)
6. Créer `.env` à partir du modèle, puis le compléter :

   ```bash
   cp deploy/prod.env.example .env
   ```

   (`deploy/preprod.env.example` en préprod.) Mot de passe PostgreSQL :
   `openssl rand -hex 24`. Empreinte du mot de passe de préprod : commande
   indiquée dans le modèle.
7. Premier déploiement, avec chargement des prestations et réalisations :

   ```bash
   deploy/deploy.sh --seed
   ```

8. Prod uniquement : sauvegarde quotidienne de la base (ligne `crontab`
   indiquée dans `deploy/backup.sh`) ; copier régulièrement `backups/` hors du VPS.
9. Google Cloud : restreindre la clé Places aux IP des deux VPS.

### Mettre à jour

```bash
deploy/deploy.sh
```

Le script récupère la branche du VPS (`git pull`), reconstruit l'API, puis le
site. Ajouter `--seed` après une modification de `api/data/seed_*.sql` (les
listes en base sont remplacées). Commandes utiles : `docker compose ps`,
`docker compose logs -f api`.

Tester toute la pile en local : copier `deploy/preprod.env.example` en `.env`,
mettre `SITE_DOMAIN=localhost` (certificat local de Caddy), puis lancer
`deploy/deploy.sh --seed` (ports 80 et 443 libres nécessaires).

## Démo sur Render

Version de démonstration pour montrer l'avancement à l'artisan, décrite dans
`render.yaml` (offres gratuites). Elle ne remplace ni la préprod ni la production.

1. Pousser le code sur GitHub (Render déploie la branche `main`).
2. Render → **New → Blueprint** → choisir ce dépôt : Render crée l'API
   (`sc-plaquiste-api`), le site (`sc-plaquiste-site`) et la base PostgreSQL.
3. Renseigner les variables demandées :
   - API : `CORS_ORIGIN` = adresse du site (ex. `https://sc-plaquiste-site.onrender.com`),
     `GOOGLE_API_KEY`, `PLACE_ID` ;
   - site : `NEXT_PUBLIC_API_URL` = adresse de l'API (ex. `https://sc-plaquiste-api.onrender.com`).
4. Les adresses définitives s'affichent après la création : si elles diffèrent,
   corriger les deux variables puis relancer un déploiement du site (« Manual Deploy »),
   car `NEXT_PUBLIC_API_URL` est lue au build.

À savoir :

- L'API gratuite s'endort après 15 minutes sans visite : les avis et les
  réalisations mettent 30 à 60 secondes à apparaître au réveil.
- Les tables sont créées et les prestations et réalisations rechargées à chaque
  démarrage de l'API (`data/create_tables.sql`, `data/seed_services.sql`,
  `data/seed_projects.sql`).
- Le formulaire n'envoie pas d'e-mail (pas de Brevo) : les demandes sont écrites
  dans les journaux de l'API sur Render.
- La clé Google ne doit pas être restreinte à une adresse IP (celles de Render
  varient) ; garder la restriction à « Places API (New) ».
- Le site envoie `X-Robots-Tag: noindex` et `NEXT_PUBLIC_SITE_ENV=demo` : il n'apparaît pas dans les moteurs de recherche.
- La base PostgreSQL gratuite expire 30 jours après sa création.
- Le site lit l'API pendant son build : un nouveau déploiement du site (« Manual
  Deploy ») met à jour le HTML vu par Google après une modification des données.

## Configuration des e-mails

Brevo est le **service d'envoi** (société française, données hébergées dans l'UE,
offre gratuite de 300 e-mails par jour). L'API l'appelle directement
(`POST https://api.brevo.com/v3/smtp/email`), sans SDK. L'artisan reçoit les
demandes sur son adresse Gmail `scplaquiste64@gmail.com` ; « Répondre » écrit
directement au visiteur.

Dans la configuration de l'API :

```dotenv
BREVO_API_KEY=xkeysib-xxxxxxxxxxxx
MAIL_FROM=site@votre-domaine.fr
MAIL_FROM_NAME=Site SC Plaquiste
MAIL_TO=scplaquiste64@gmail.com
```

Mise en place dans Brevo :

1. Créer une clé API : **SMTP & API → Clés API**.
2. Authentifier le domaine d'envoi : **Expéditeurs, domaines et IP dédiées →
   Domaines**, puis ajouter chez le registraire les enregistrements DNS donnés
   (code Brevo, DKIM, DMARC).
3. Déclarer l'expéditeur `MAIL_FROM` sur ce domaine.

L'adresse Gmail est le destinataire ; elle ne doit pas servir d'expéditeur
(Gmail refuse les e-mails envoyés en son nom par un service tiers). Sans
`BREVO_API_KEY` hors production, l'e-mail est affiché dans la console ; en
production, l'API refuse de démarrer sans `BREVO_API_KEY`, `MAIL_FROM` et
`MAIL_TO`. Les vraies clés restent dans des fichiers ignorés par Git.

## Prérequis

- Node.js en version LTS et npm.
- PostgreSQL : une base locale pour le développement (par exemple dans Docker) ;
  sur les VPS, la base est créée par `compose.yaml`.
- Compte Cloudinary pour les photos.
- Compte Brevo et domaine authentifié pour l'envoi des e-mails.
- Projet Google Cloud avec Places API (New).
- Deux VPS OVH avec Docker, et un nom de domaine (DNS modifiables).

## Démarrage

Le front-end Next.js est dans `front/` et l'API Express dans `api/`. Les types
échangés entre les deux (corps des requêtes et des réponses de l'API) sont dans
`shared/types/index.d.ts`, importés avec l'alias `@shared/*` déclaré dans les deux
`tsconfig.json`. Ce dossier ne contient que des types : rien n'est livré en production.

```bash
cd front
npm install
cp .env.example .env.local
npm run dev
```

Le site est configuré pour l'export statique. `npm run build` génère le dossier
`front/out/`, prêt à être déployé sur un hébergement statique.

Pour l'API, `src/app.ts` configure Express et exporte l'application sans ouvrir
de port. `src/server.ts` est le point d'entrée qui démarre le serveur. Cette
séparation permet de faire évoluer l'API et de tester l'application sans lancer
le serveur d'écoute.

```bash
cd api
npm install
cp .env.example .env
npm run dev
```

Renseigner au minimum `CORS_ORIGIN` dans `api/.env` avant de lancer l'API.

Base de données (PostgreSQL) : renseigner `DATABASE_URL` dans `api/.env`, puis créer
les tables une fois avec `npm run db:create` (script rejouable). La table
`google_reviews_cache` garde les avis Google 24 h, ce qui limite les appels à
Google à un par jour, même après un redémarrage de l'API. Sans base configurée,
l'API fonctionne avec un cache en mémoire uniquement.

Prestations et réalisations (sections Services et Réalisations, chargées depuis
l'API) : déposer les photos dans la médiathèque Cloudinary, copier le « Public ID »
de chaque photo dans `api/data/seed_services.sql` ou `api/data/seed_projects.sql`,
puis lancer `npm run db:seed` (remplace les deux listes). La photo de la section
À propos reste dans le code (`AboutSection.tsx`). Côté front, renseigner
`NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` dans `front/.env.local`. Le dashboard
remplacera cette étape manuelle.

Hors Docker, `npm run build` compile l'API dans `dist/` et `npm start` démarre
`dist/server.js`. Sur les VPS, tout passe par `deploy/deploy.sh`.
