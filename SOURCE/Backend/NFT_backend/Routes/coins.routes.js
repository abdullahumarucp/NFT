import {Router} from "express"
import { createcoin, deletecoin, getallcoins, getcoinbyid, getusercoins, updatecoin, updaterate } from "../controllers/coins.controller.js"
import { upload } from "../middelwares/multer.middelware.js"
import { verifyjwt } from "../middelwares/auth.middleware.js"

const router=Router()

router.post("/createcoin",verifyjwt,upload.single("image"),createcoin)
router.get("/getallcoins",getallcoins)
router.get("/getcoinbyid/:id",getcoinbyid)
router.put("/updatecoin/:id",verifyjwt,upload.single("image"),updatecoin)
router.put("/updaterate/:id",verifyjwt,updaterate)
router.delete("/deletecoin/:id",verifyjwt,deletecoin)
router.get("/getusercoins",verifyjwt,getusercoins)

export default router
