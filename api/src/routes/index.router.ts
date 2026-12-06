import { Router } from "express";
import { router as contactRouter } from "./contact.router.js";

export const router = Router();

router.get("/health", (_req, res) => {
  res.status(200).send({ message: "site vitrine" });
});

router.use("/contact", contactRouter);
