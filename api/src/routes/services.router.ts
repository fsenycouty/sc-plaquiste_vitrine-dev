/**
 * Routes des prestations, montées sur /api/services par index.router.
 */
import { Router } from "express";
import { listServices } from "../controllers/services.controller.js";

export const router = Router();

router.get("/", listServices);
