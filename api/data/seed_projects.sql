-- Réalisations de la galerie (photos temporaires, en attendant le dashboard).
-- Usage : npm run db:seed (avec data/seed_services.sql)
--
-- ATTENTION : remplace toute la liste des réalisations.
-- Pour chaque photo, copier son « Public ID » depuis la médiathèque Cloudinary
-- (fiche de la photo) dans la colonne image_public_id.
-- `position` fixe l'ordre d'affichage (du plus petit au plus grand).

BEGIN;

DELETE FROM projects;

INSERT INTO projects (title, service, image_public_id, image_alt, position) VALUES
  ('Rénovation d''un mobil-home',     'Cloisons & doublage', 'chris1_mu0g57', 'Avant/après d''un mobil-home : murs en plaques de plâtre jointées, puis pièce de vie terminée et meublée', 1),
  ('Maison neuve à ossature bois',    'Cloisons & doublage', 'chris6_iqa9mk', 'Maison à ossature bois avant la pose des plaques de plâtre, avec les murs déjà jointés en haut de l''image', 2),
  ('Plafond d''une cage d''escalier', 'Faux plafonds',       'chris4_vq3lc4', 'Cage d''escalier : plafond terminé avec ses grilles de ventilation, et pose sur échafaudage pendant les travaux', 3);

COMMIT;
