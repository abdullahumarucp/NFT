import { Router } from "express";
import { createNFT, getallnfts, getnftbyid, updatenft, deletenft, transferNFT, bidOnNFT, transfernftbyemail, getallbids, getusernfts } from "../controllers/nft.controller.js";
import { upload } from "../middelwares/multer.middelware.js";
import { verifyjwt } from "../middelwares/auth.middleware.js";

const router=Router()

// Specific routes first
router.post("/create",verifyjwt,upload.single("image"),createNFT)
router.get("/all",getallnfts)
router.get("/bids",verifyjwt,getallbids)
router.get("/user",verifyjwt,getusernfts)

// Parameterized routes after
router.get("/:id",getnftbyid)
router.put("/:id",verifyjwt,upload.single("image"),updatenft)
router.delete("/:id",verifyjwt,deletenft)
router.post("/transfer/:id",verifyjwt,transferNFT)
router.post("/transferbyemail/:id",verifyjwt,transfernftbyemail)
router.post("/bid/:id",verifyjwt,bidOnNFT)

export default router
