# Image de l'API Express, construite depuis la racine du dépôt (dossier shared/ requis à la compilation) :
#   docker compose build api
FROM node:24-alpine AS build
WORKDIR /app/api
COPY api/package.json api/package-lock.json ./
RUN npm ci
COPY shared /app/shared
COPY api/tsconfig.json ./
COPY api/src ./src
# Compile dans dist/, puis retire les dépendances de développement (TypeScript, tsx…).
RUN npm run build && npm prune --omit=dev

FROM node:24-alpine
WORKDIR /app
COPY --from=build /app/api/package.json ./
COPY --from=build /app/api/node_modules ./node_modules
COPY --from=build /app/api/dist ./dist
COPY api/data ./data
USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://127.0.0.1:4000/api/health > /dev/null || exit 1
# Crée les tables manquantes (script rejouable), puis démarre l'API.
CMD ["sh", "-c", "node dist/database/run-sql.js data/create_tables.sql && exec node dist/server.js"]
