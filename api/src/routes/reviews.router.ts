/**
 * Routes des avis Google, montées sur /api/reviews par index.router.
 */
import { Router } from "express";
import { listReviews } from "../controllers/reviews.controller.js";

export const router = Router();

router.get("/", listReviews);
