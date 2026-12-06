-- Création des tables de l'API SC Plaquiste (PostgreSQL / Neon).
-- Script rejouable : `npm run db:create`.

BEGIN;

-- Cache des avis Google : une seule ligne (id = 1), remplacée au plus une fois par jour.
-- `data` contient la réponse déjà mise en forme pour le site (note, nombre d'avis, 3 avis).
CREATE TABLE IF NOT EXISTS google_reviews_cache (
  id         SMALLINT    PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  data       JSONB       NOT NULL,
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMIT;
