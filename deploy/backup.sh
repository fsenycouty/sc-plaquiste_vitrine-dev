#!/usr/bin/env bash
# Sauvegarde de la base PostgreSQL dans backups/ (14 jours gardés).
# Tâche quotidienne sur le VPS de production (crontab -e) :
#   30 3 * * * /home/deploy/sc-plaquiste/deploy/backup.sh >> /home/deploy/backup.log 2>&1
# Restauration : gunzip -c backups/<fichier>.sql.gz | docker compose exec -T db psql -U sc_plaquiste sc_plaquiste
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p backups
file="backups/sc_plaquiste-$(date +%Y-%m-%d_%H%M).sql.gz"
docker compose exec -T db pg_dump -U sc_plaquiste --clean --if-exists sc_plaquiste | gzip > "$file"
find backups -name 'sc_plaquiste-*.sql.gz' -mtime +14 -delete
echo "Sauvegarde : $file"
