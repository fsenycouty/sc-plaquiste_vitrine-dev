/**
 * Configure et exporte l'application Express sans démarrer de serveur réseau.
 * Cette séparation permet d'importer l'application dans les tests sans ouvrir de port.
 */
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { router as apiRouter } from "./routes/index.router.js";
import { errorHandler, notFound } from './middlewares/error.middleware.js';

const app = express();

// Derrière le proxy de l'hébergeur, l'IP du visiteur est lue dans X-Forwarded-For
// (nécessaire à la limitation des envois par IP). Activé avec TRUST_PROXY=1.
if (process.env.TRUST_PROXY) {
  app.set('trust proxy', Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY);
}

// CORS limite les origines navigateur autorisées à lire les réponses de l'API.
// Ce mécanisme ne remplace pas l'authentification et ne bloque pas les appels directs.
// Plusieurs origines possibles, séparées par des virgules (ex. localhost et IP du réseau local).
const corsOrigin = process.env.CORS_ORIGIN;
if (!corsOrigin) {
  throw new Error('La variable CORS_ORIGIN doit être définie.');
}
app.use(cors({ origin: corsOrigin.split(',').map((origin) => origin.trim()) }));

// Lecture des corps JSON envoyés par le site et le futur dashboard.
app.use(express.json({ limit: '20kb' }));

app.use("/api", apiRouter);

app.use(notFound);
app.use(errorHandler);

export { app };
