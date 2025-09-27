import { User } from "../models/user.model.js";
import { asynchandler } from "../utils/asynchandler.js";
import { apiresponse } from "../utils/responsehandler.js";
import { apierror } from "../utils/apierror.js";
import { Coin } from "../models/coin.model.js";
 
import path from 'path';
import fs from 'fs';

// const delunverifiedusers=asynchandler(async(req,res)=>{

//     const users=await User.deleteMany({verified:false})
//     if (users) {
//         return res.json({users_deleted:users})
//     }else{
//         return res.json({message:"no users to delete"})
//     }


// })

const generateaccestoken=async(userid)=>{
try {
    const user=await User.findById(userid)
    const accesstoken=await user.generateaccesstoken()

    await user.save()
    return {accesstoken}
} catch (error) {
    throw new apierror(500,"Error generating token")
}
}

let registeruser = asynchandler(async (req, res) => {
    console.log("Register route hit");
    const { email, password, fullname, role } = req.body;
    const profile = req.file

    // Validate input fields
    if (!email || !password || !fullname) {
        throw new apierror(400, "All fields are required");
    }

    // Check for existing email
    const existedEmail = await User.findOne({ email });
    if (existedEmail) {
        return res.status(401).json({ message: "Email already exists" });
    }

    let user;
    try {
        // Create user object with required fields
        const userData = {
            email,
            password,
            fullname,
            role,
        };

        // Add profile image if it exists
        if (profile) {
            userData.profile = profile.filename;
        }

        // Create the user
        user = await User.create(userData);
        await user.save();
        
        let created_user = await User.findById(user._id).select('-password')
        return res.status(200).json({ message: "Signed up successfully", user: created_user });
    } catch (error) {
        console.error("Error creating user:", error);
        return res.status(500).json({ message: "Error creating user", error: error.message });
    }
});

const resendotp = asynchandler(async (req, res) => {
    const { email } = req.body;

    const user = await User.findOne({ email: email });
    if (user.verified) {
        return res.json({ message: "Already verified, please login" });
    } else {
        const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        user.verificationcode = verificationCode;
        await user.save();

        await sendemailverification(user.email, user.verificationcode);

        return res.json({ message: "Verify using the OTP sent to your email", otp: user.verificationcode });
    }
});

const login = asynchandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email) {
        throw new apierror(400, "Email is required");
    }

    const user = await User.findOne({ email: email });
    // if (user && !user.verified) {
    //     return res.status(401).json({ message: "Please verify your account" });
        
    // }

    if (!user) {
        throw new apierror(400, "User does not exist");
    }

    const isPasswordValid = await user.isPasswordCorrect(password);

    if (!isPasswordValid) {
        throw new apierror(404, "Password is not valid");
    }
const options={
    httpOnly:true,
    secure:true
}
    const {accesstoken}=await generateaccestoken(user._id)

    const loggedInUser = await User.findById(user._id).select("-password");
    if (loggedInUser) {
        return res
        .status(200)
        .cookie('accesstoken',accesstoken,options)
        .json(new apiresponse(200, {user:loggedInUser,token:accesstoken}));
    } else {
        return res.json({ message: "User is not verified" });
    }
});

const verifyemail = asynchandler(async (req, res) => {
    try {
        const { code } = req.body;
        const user = await User.findOne({ verificationcode: code });
        if (!user) {
            throw new apierror(404, "Invalid or expired code");
        } else {
            user.verified = true;
            user.verificationcode = undefined; // Clear the verification code
            await user.save();
            const verifiedUser = await User.findById(user._id).select('-password');
            return res.json(new apiresponse(200, verifiedUser, "Verified user"));
        }
    } catch (error) {
        console.error("Verification code error:", error);
        return res.status(500).json({ message: "Error verifying code" });
    }
});

 
 

const forgotpassword = asynchandler(async (req, res) => {
    const { email } = req.body;

    const user = await User.findOne({ email: email });
    if (user) {
        const verificationcode = Math.floor(100000 + Math.random() * 900000).toString();
        user.forgetpasswordotp = verificationcode;
        await user.save();
        await sendemailverification(user.email, user.forgetpasswordotp);

        res.status(200).json({ message: "Please verify the OTP we have sent to your email",otp:user.forgetpasswordotp });
    } else {
        res.status(404).json({ message: "User not found" });
    }
});

const verifyforgetpassotp = asynchandler(async (req, res) => {
    const { otp, newpassword } = req.body;

    const user = await User.findOne({ forgetpasswordotp: otp });

    if (user) {
        user.password = newpassword;
        await user.save();

        res.status(200).json({ message: "Password updated successfully" });
    } else {
        res.status(401).json({ message: "Please provide a valid OTP" });
    }
});

const updateprofile=asynchandler(async(req,res)=>{
    const { fullname, email} = req.body;
    
    const userId = req.user.id; // Get user ID from authenticated user

    // Find existing user
    const existingUser = await User.findById(userId);
    if(!existingUser) {
        throw new apierror(404, "User not found");
    }

    // Prepare update fields
    const updateFields = {
        updatedAt: Date.now()
    };

    // Update fullname if provided
    if(fullname) {
        updateFields.fullname = fullname.toLowerCase();
    }

    // Update email if provided and different from current
    if(email && email !== existingUser.email) {
        // Check if new email already exists
        const emailExists = await User.findOne({ email });
        if(emailExists) {
            throw new apierror(400, "Email already exists");
        }
        updateFields.email = email.toLowerCase();
        updateFields.verified = false; // Reset verification status for new email
       
    }

    // Update password if provided
 

    // Update profile image if provided
    
    // Update user
    const updatedUser = await User.findByIdAndUpdate(
        userId,
        { $set: updateFields },
        { new: true }
    ).select('-password');

    // If email was updated, send verification email
    if(email && email !== existingUser.email) {
        await sendemailverification(updatedUser.email, updatedUser.verificationcode);
        return res.status(200).json(new apiresponse(200, updatedUser, "Profile updated. Please verify your new email."));
    }

    return res.status(200).json(new apiresponse(200, updatedUser, "Profile updated successfully"));
});

const getallusers=asynchandler(async(req,res)=>{
    const users = await User.find({});

    res.json({users:users})
})
const deleteuser=asynchandler(async(req,res)=>{
    const {id}=req.params

    const deleteduser=await User.findByIdAndDelete(id)

    if (deleteduser) {
        res.json({mesaage:"user deleted Successfully",
            user:deleteduser
        })
    }
})
export const logout=asynchandler(async(req,res)=>{
    const options = {
        httpOnly: true,
        secure: true,
        samesite: 'none',
        path:'/'
    }
    res.clearCookie('accesstoken',options)
    res.json({message:"logged out successfully"})
})

export const verifyuser=asynchandler(async(req,res)=>{
    const {id}=req.params

    const user=await User.findById(id)
    if (user) {
        user.verified=true
        await user.save()
        res.json({message:"User verified successfully"})
    }
    else{
        res.json({message:"User not found"})
    }
    
})

export const changepassword=asynchandler(async(req,res)=>{
    const {oldpassword,newpassword}=req.body
    const user=await User.findById(req.user._id)
    if(!user){
        throw new apierror(404,"User not found")
    }
    const isPasswordCorrect=await user.isPasswordCorrect(oldpassword)
    if(!isPasswordCorrect){
        throw new apierror(401,"Old password is incorrect")
    }
    user.password=newpassword
    await user.save()
    res.json({message:"Password changed successfully"})
})
 
export const changeprofilepic=asynchandler(async(req,res)=>{
    const user=await User.findById(req.user.id)
    if(!user){
        throw new apierror(404,"User not found")
    }
    const profile=req.file
    if(!profile){
        throw new apierror(400,"Profile image is required")
    }
    user.profile=profile.filename
    await user.save()
    res.json({message:"Profile image changed successfully"})
})

export const addcoin=asynchandler(async(req,res)=>{
    const {coinid}=req.body
    const user=await User.findById(req.user.id)
    if(!user){
        throw new apierror(404,"User not found")
    }
})

const addCoins = asynchandler(async (req, res) => {
    const { userId, coinId, amount } = req.body; // Expecting userId, coinId, and amount in the request body

    // Validate input
    if (!userId || !coinId || !amount) {
        throw new apierror(400, "User ID, Coin ID, and amount are required");
    }

    const user = await User.findById(userId);
    if (!user) {
        throw new apierror(404, "User not found");
    }

    const coin = await Coin.findById(coinId);
    if (!coin) {
        throw new apierror(404, "Coin not found");
    }

    // Check if the coin already exists in the user's coins array
    const existingCoin = user.coins.find(c => c.coinId.toString() === coinId);
    if (existingCoin) {
        // If it exists, update the amount
        existingCoin.amount += amount;
    } else {
        // If it doesn't exist, add a new entry
        user.coins.push({ coinId, amount });
    }

    await user.save();

    return res.status(200).json({ message: "Coins added successfully", coins: user.coins });
});
export const getuserbyemail=asynchandler(async(req,res)=>{
    const {email}=req.params
    const user=await User.findOne({email})
    if(!user){
        throw new apierror(404,"User not found")
    }
    return res.json({user,
        message:"User found"
    })
})
export const getuserbyid=asynchandler(async(req,res)=>{
    const {id}=req.params
    const user=await User.findById(id)
    if(!user){
        throw new apierror(404,"User not found")
    }
    return res.json({user,
        message:"User found"
    })
})
export { registeruser, verifyemail, login, forgotpassword, verifyforgetpassotp, resendotp, updateprofile, getallusers, deleteuser, addCoins };
