-- Création des tables de l'API SC Plaquiste (PostgreSQL).
-- Script rejouable : `npm run db:create`.

BEGIN;

-- Cache des avis Google : une seule ligne (id = 1), remplacée au plus une fois par jour.
-- `data` contient la réponse déjà mise en forme pour le site (note, nombre d'avis, 5 avis au plus).
CREATE TABLE IF NOT EXISTS google_reviews_cache (
  id         SMALLINT    PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  data       JSONB       NOT NULL,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Réalisations affichées dans la galerie du site ; les photos sont hébergées sur Cloudinary.
-- `image_public_id` est l'identifiant de la photo dans Cloudinary (« Public ID »).
-- Remplie pour l'instant par data/seed_projects.sql, plus tard par le dashboard.
CREATE TABLE IF NOT EXISTS projects (
  id              INTEGER     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title           TEXT        NOT NULL,
  service         TEXT        NOT NULL,
  image_public_id TEXT        NOT NULL UNIQUE,
  image_alt       TEXT        NOT NULL,
  position        SMALLINT    NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMIT;
