-- Prestations de la section « La gamme de services » (en attendant le dashboard).
-- Usage : npm run db:seed
--
-- ATTENTION : remplace toute la liste des prestations.
-- `description` : le texte entre **doubles étoiles** est affiché en gras.
-- `image_public_id` : « Public ID » de la photo dans Cloudinary, ou NULL (cadre en attente de photo).
-- `position` fixe l'ordre d'affichage (du plus petit au plus grand).

BEGIN;

DELETE FROM services;

INSERT INTO services (title, description, image_public_id, image_alt, position) VALUES
  ('Cloisons & doublage',
   'Montage des rails, **doublage des cloisons** existantes ou construction de nouveaux espaces.',
   'chris3_qgnwnx', 'Grand volume brut sous l''ossature métallique du plafond, avant la pose des plaques de plâtre', 1),
  ('Faux plafonds',
   'Vous souhaitez faire installer un **faux plafond** ou repeindre celui-ci ? Je me charge de tous les travaux en autonomie.',
   'chris5_dsbffo', 'Avant/après : couloir au plafond brut avec les plaques prêtes à poser, puis faux plafond posé et jointé', 2),
  ('Jointoiement',
   'Installation des **plaques de plâtre** selon la méthode de pose choisie et application des **bandes à joint**.',
   'chris2_anv1k6', 'Avant/après : mur abîmé autour d''un placard, puis plaques de plâtre neuves avec bandes et joints', 3),
  ('Ratissage',
   'Préparation et lissage des surfaces pour obtenir des murs réguliers et prêts à recevoir leur finition.',
   NULL, NULL, 4),
  ('Mur crépi intérieur',
   'Réalisation ou rénovation de crépi intérieur pour donner du relief et une finition soignée à vos murs.',
   NULL, NULL, 5),
  ('Isolation',
   'Amélioration des **performances énergétiques** : je vous conseille sur le choix du matériau isolant, en intérieur comme en extérieur.',
   NULL, NULL, 6);

COMMIT;
