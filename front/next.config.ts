/**
 * Configuration Next.js : export statique (dossier out/), servi par Caddy sur les VPS
 * (voir front/Dockerfile) et par Render pour la démo.
 * Aucune fonctionnalité serveur n'est disponible après le build.
 */
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Masque le badge de développement ; les erreurs restent visibles.
  devIndicators: false,
  // Autorise le chargement des ressources de développement depuis le réseau local.
  allowedDevOrigins: ['192.168.1.*'],
  // Génère des fichiers HTML/CSS/JS statiques dans out/
  output: 'export',
  // Une page = un dossier contenant index.html (servi tel quel par le serveur web)
  trailingSlash: true,
  // Pas de serveur d'optimisation d'images en statique ; les fichiers sont servis tels quels
  images: { unoptimized: true },
  // Au build, les sections lisent l'API (jusqu'à 90 s si l'API Render se réveille) :
  // délai par page relevé au-delà des 60 s par défaut.
  staticPageGenerationTimeout: 180,
};

export default nextConfig;
