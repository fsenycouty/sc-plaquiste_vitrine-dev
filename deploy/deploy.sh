#!/usr/bin/env bash
# Met en ligne la dernière version de la branche suivie par ce VPS
# (prod : main ; préprod : develop), à lancer depuis n'importe quel dossier :
#   deploy/deploy.sh          déploiement normal
#   deploy/deploy.sh --seed   recharge aussi les prestations et réalisations
#                             (data/seed_*.sql remplace les listes en base)
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
  echo "Fichier .env absent : copier deploy/prod.env.example ou deploy/preprod.env.example en .env." >&2
  exit 1
fi

echo "→ Récupération de la branche $(git rev-parse --abbrev-ref HEAD)"
git pull --ff-only

echo "→ Base et API"
docker compose up -d --build --wait db api

if [ "${1:-}" = "--seed" ]; then
  echo "→ Prestations et réalisations"
  docker compose exec -T api node dist/database/run-sql.js data/seed_services.sql data/seed_projects.sql
fi

# Le site est construit après l'API : il lit ses données pour les écrire dans le HTML.
echo "→ Site"
BUILD_ID="$(date +%s)" docker compose build web
docker compose up -d --wait web

docker image prune -f > /dev/null
echo "✓ En ligne : https://$(grep '^SITE_DOMAIN=' .env | cut -d= -f2)"
