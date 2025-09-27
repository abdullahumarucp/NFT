import { Router } from "express";
import {  deleteuser,   forgotpassword, getallusers, login ,logout,registeruser, resendotp, updateprofile, verifyemail, verifyforgetpassotp, verifyuser,changepassword,changeprofilepic,addcoin, addCoins, getuserbyemail, getuserbyid } from "../controllers/user.controller.js";
import { verifyjwt } from "../middelwares/auth.middleware.js";
import {upload} from '../middelwares/multer.middelware.js'
const router=Router()

router.route('/signup').post(upload.single('profile'),registeruser)
router.route('/login').post(login)
router.route('/logout').post(logout)
router.route('/me').get(verifyjwt,(req,res)=>{
    res.json({user: req.user})
})
router.route('/getuserbyemail/:email').get(getuserbyemail)
router.route('/getuserbyid/:id').get(getuserbyid)
router.route('/verified/:id').post(verifyuser)
router.route('/verifyemail').post(verifyemail)
router.route('/forgetpassword').post(forgotpassword)
router.route('/verifyotp').post(verifyforgetpassotp)
router.route('/resendotp').post(resendotp)
// router.route('/delunverifiedusers').delete(delunverifiedusers)
router.route('/updateprofile').post(verifyjwt, upload.single('profile'), updateprofile)
router.route('/getallusers').get(getallusers)
router.route('/addcoins').post(verifyjwt,addCoins)

router.route('/deleteuser/:id').delete(deleteuser)
router.route('/changepassword').post(verifyjwt,changepassword)
router.route('/changeprofilepic').post(verifyjwt,upload.single('profile'),changeprofilepic)

export default router