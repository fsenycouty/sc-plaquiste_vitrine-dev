import { Router } from "express";

export const router = Router();

router.get("/health", (_req, res) => {
  res.status(200).send({ message: "site vitrine" });
});