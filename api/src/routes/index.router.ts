import { Router } from "express";
import { router as contactRouter } from "./contact.router.js";
import { router as reviewsRouter } from "./reviews.router.js";

export const router = Router();

router.get("/health", (_req, res) => {
  res.status(200).send({ message: "site vitrine" });
});

router.use("/contact", contactRouter);
router.use("/reviews", reviewsRouter);
