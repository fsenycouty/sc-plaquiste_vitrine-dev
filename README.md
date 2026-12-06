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
- Formulaire de contact relié à l'API (validation Zod, envoi par Resend).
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
- **Base de données** : PostgreSQL, hébergé chez O2switch en production et en
  local (Docker) pour le développement.
- **Photos** : Cloudinary ; l'ajout initial des photos à la galerie est manuel.
- **E-mails** : Resend pour envoyer les demandes du formulaire à
  `scplaquiste64@gmail.com`.
- **Avis** : Google Places API (New), sous réserve de configurer et protéger la
  clé selon son usage côté serveur ou navigateur.
- **Hébergement** : O2switch, offre mutualisée (voir ci-dessous).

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

## Hébergement : O2switch mutualisé

**Décision** : le site, l'API et le futur dashboard sont hébergés sur l'offre
**mutualisée** d'O2switch, et non sur un VPS.

- **Site vitrine et dashboard PWA** : fichiers statiques (`front/out/`) servis
  par Apache, en HTTPS avec le certificat gratuit AutoSSL (obligatoire pour la PWA).
- **API Express** : application Node.js lancée par « Setup Node.js App »
  (Phusion Passenger) dans le cPanel, sur un sous-domaine (`api.sondomaine.fr`).
- **Base de données** : PostgreSQL d'O2switch, créé depuis le cPanel (« Bases de
  données PostgreSQL ») et utilisé par l'API sur le même serveur. Neon a été
  écarté : un service externe de moins, et la base est au plus près de l'API.

**Pourquoi le mutualisé suffit** : un site vitrine à faible trafic et un dashboard
utilisé par une seule personne (l'artisan). L'hébergeur gère le système, la
sécurité, les sauvegardes, le HTTPS et les e-mails ; il n'y a aucun serveur à
administrer. Un VPS ne serait utile qu'en cas de besoins lourds (nombreux
utilisateurs, traitement d'images côté serveur, temps réel, Docker).

**Contraintes à respecter** :

- Envoyer les photos du dashboard **directement à Cloudinary** depuis le
  navigateur (envoi signé par l'API), sans les faire transiter par l'API.
- Activer `trust proxy` (`TRUST_PROXY=1`) : Apache est placé devant Node, et
  sans ce réglage la limite d'envois par IP et les cookies sécurisés ne
  fonctionnent pas.
- Ne rien garder d'important en mémoire : Passenger peut arrêter l'API
  inactive (d'où le cache des avis Google en base). La première requête après
  une pause est plus lente.
- Tâches planifiées éventuelles : tâches Cron du cPanel, pas de processus permanent.

## Démo sur Render

Version de démonstration pour montrer l'avancement à l'artisan, décrite dans
`render.yaml` (offres gratuites). Elle ne remplace pas la production chez O2switch.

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
- Le formulaire n'envoie pas d'e-mail (pas de Resend) : les demandes sont écrites
  dans les journaux de l'API sur Render.
- La clé Google ne doit pas être restreinte à une adresse IP (celles de Render
  varient) ; garder la restriction à « Places API (New) ».
- Le site envoie `X-Robots-Tag: noindex` : il n'apparaît pas dans les moteurs de recherche.
- La base PostgreSQL gratuite expire 30 jours après sa création.
- Le site lit l'API pendant son build : un nouveau déploiement du site (« Manual
  Deploy ») met à jour le HTML vu par Google après une modification des données.

## Configuration des e-mails

Resend est le **service d'envoi**. L'artisan reçoit les demandes sur son adresse
Gmail `scplaquiste64@gmail.com`.

Dans la configuration de l'API :

```dotenv
RESEND_API_KEY=re_xxxxxxxxxxxx
MAIL_FROM=site@envoi.votre-domaine.fr
MAIL_TO=scplaquiste64@gmail.com
```

`MAIL_FROM` doit utiliser un domaine ou sous-domaine vérifié dans Resend et
configuré avec les enregistrements DNS demandés par le service. L'adresse Gmail
est le destinataire ; elle ne doit pas être utilisée comme expéditeur sauf si
son domaine est vérifié dans Resend. Les vraies clés et valeurs d'environnement
restent dans des fichiers ignorés par Git.

## Prérequis

- Node.js en version LTS et npm.
- PostgreSQL : une base locale pour le développement (par exemple dans Docker)
  et une base PostgreSQL créée dans le cPanel d'O2switch pour la production.
- Compte Cloudinary pour les photos.
- Compte Resend et domaine vérifié pour l'envoi des e-mails.
- Projet Google Cloud avec Places API (New).
- Accès à l'hébergement O2switch pour la mise en production.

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

En production, `npm run build` compile l'API dans `dist/` et `npm start` démarre
`dist/server.js`.
