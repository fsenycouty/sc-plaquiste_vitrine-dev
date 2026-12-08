# Image du site : export statique de Next.js servi par Caddy (HTTPS automatique),
# qui transmet aussi /api/* à l'API. Construite depuis la racine du dépôt :
#   docker compose build web
FROM node:24-alpine AS build
WORKDIR /app/front
COPY front/package.json front/package-lock.json ./
RUN npm ci
COPY shared /app/shared
COPY front/ ./

# Variables lues au build (NEXT_PUBLIC_… : visibles des visiteurs, aucun secret).
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_SITE_ENV
ARG NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
# Adresse de l'API joignable pendant le build (l'API du serveur, sur 127.0.0.1).
ARG API_BUILD_URL
# Change à chaque déploiement : le build est relancé pour écrire les données à jour dans le HTML.
ARG BUILD_ID
ENV NEXT_TELEMETRY_DISABLED=1 \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_SITE_ENV=$NEXT_PUBLIC_SITE_ENV \
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=$NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME \
    API_BUILD_URL=$API_BUILD_URL
RUN echo "Build $BUILD_ID" && npm run build

FROM caddy:2-alpine
COPY deploy/caddy/ /etc/caddy/
COPY --from=build /app/front/out /srv
