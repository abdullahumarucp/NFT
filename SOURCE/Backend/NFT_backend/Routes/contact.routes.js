import { Router } from "express";
import { 
    createContact, 
    getAllContacts, 
    getContactById, 
    updateContactStatus, 
    deleteContact, 
    getContactsByStatus 
} from "../controllers/contact.controller.js";
import { verifyjwt } from "../middelwares/auth.middleware.js";

const router = Router();

// Public routes
router.post("/create", createContact);

// Protected routes (require authentication)
router.get("/all", verifyjwt, getAllContacts);
router.get("/status/:status", verifyjwt, getContactsByStatus);
router.get("/:id", verifyjwt, getContactById);
router.patch("/:id/status", verifyjwt, updateContactStatus);
router.delete("/:id", verifyjwt, deleteContact);

export default router; 