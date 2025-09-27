import express from "express";
import {
  createPurchaseRequest,
  verifySession,
  getBalance,
  getEarnings,
  sellCoin,
} from "../controllers/coinPurchase.controller.js";
import { verifyjwt } from "../middelwares/auth.middleware.js";

const router = express.Router();

// Protected routes (require authentication)
router.use(verifyjwt);

// User routes
router.post("/create", createPurchaseRequest);
router.post("/sell", sellCoin);
router.post("/verify-session", verifySession);
router.get("/balance", getBalance);
router.get("/earnings", getEarnings);

export default router;
