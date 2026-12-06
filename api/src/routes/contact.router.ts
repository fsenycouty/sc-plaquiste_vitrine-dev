/**
 * Routes du formulaire de contact, montées sur /api/contact par index.router.
 */
import { Router } from "express";
import { createContactRequest } from "../controllers/contact.controller.js";
import { contactLimiter } from "../middlewares/rate-limit.middleware.js";
import { validateBody } from "../middlewares/validate.middleware.js";
import { contactSchema } from "../schemas/contact.schema.js";

export const router = Router();

router.post("/", contactLimiter, validateBody(contactSchema), createContactRequest);
