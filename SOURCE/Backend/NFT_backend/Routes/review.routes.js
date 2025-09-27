import { Router } from "express";
import { addReview, getAllReviews, getReviewById, updateReview, deleteReview } from "../controllers/review.controller.js";
import { verifyjwt } from "../middelwares/auth.middleware.js";

const router = Router();

// Public routes
router.get("/all", getAllReviews);
router.get("/:id", getReviewById);

// Protected routes (require authentication)
router.post("/add", verifyjwt, addReview);
router.put("/:id", verifyjwt, updateReview);
router.delete("/:id", verifyjwt, deleteReview);

export default router; 