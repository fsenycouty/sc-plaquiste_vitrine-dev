/**
 * Routes des réalisations, montées sur /api/projects par index.router.
 */
import { Router } from "express";
import { listProjects } from "../controllers/projects.controller.js";

export const router = Router();

router.get("/", listProjects);
