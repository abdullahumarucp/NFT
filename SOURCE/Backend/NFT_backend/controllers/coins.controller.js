import { asynchandler } from "../utils/asynchandler.js";
import { apiresponse } from "../utils/responsehandler.js";
import { apierror } from "../utils/apierror.js";
import { User } from "../models/user.model.js";
import { NFT } from "../models/nft.model.js";
import { Coin } from "../models/coin.model.js";
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const createcoin=asynchandler(async(req,res)=>{
    const {name,rate,currency}=req.body
    const image=req.file
    if(!name || !rate || !currency || !image){
        throw new apierror(400,"All fields are required")
    }
    const coin=await Coin.create({
        name,
        rate: [{ rate }], // Initialize rate as array with first rate object
        currency,
        symbol:image.filename
    })
    return res.status(201).json(new apiresponse(201,coin,"Coin created successfully"))
})

export const getallcoins=asynchandler(async(req,res)=>{
    const coins=await Coin.find({})
    return res.status(200).json(new apiresponse(200,coins,"All coins fetched successfully"))
})

export const getcoinbyid=asynchandler(async(req,res)=>{
    const {id}=req.params
    const coin=await Coin.findById(id)
    if(!coin){
        throw new apierror(404,"Coin not found")
    }
    return res.status(200).json(new apiresponse(200,coin,"Coin fetched successfully"))
})
export const updatecoin=asynchandler(async(req,res)=>{
    const {id}=req.params
    const {name,rate,currency}=req.body
    const image=req.file

    const existingCoin = await Coin.findById(id)
    if(!existingCoin){
        throw new apierror(404,"Coin not found")
    }

    const updateFields = {
        name: name || existingCoin.name,
        currency: currency || existingCoin.currency,
        updatedAt: Date.now()
    }

    // Push new rate if provided
    if (rate) {
        await Coin.findByIdAndUpdate(
            id,
            { $push: { rate: { rate } } }
        )
    }

    if(image){
        try {
            // Delete old image file
            const oldImagePath = path.join(process.cwd(), 'public', existingCoin.symbol)
            if (fs.existsSync(oldImagePath)) {
                fs.unlinkSync(oldImagePath)
                console.log("Old coin image deleted successfully")
            } else {
                console.log("Old coin image file not found at path:", oldImagePath)
            }
        } catch (error) {
            console.error("Error deleting old coin image:", error)
            // Continue with the update even if file deletion fails
        }
        updateFields.symbol = image.filename
    }

    const updatedCoin = await Coin.findByIdAndUpdate(
        id,
        {
            $set: updateFields
        },
        {
            new: true
        }
    )

    return res.status(200).json(new apiresponse(200,updatedCoin,"Coin updated successfully"))
})

export const deletecoin=asynchandler(async(req,res)=>{
    const {id}=req.params
    const coin=await Coin.findById(id)
    if(!coin){
        throw new apierror(404,"Coin not found")
    }
    await coin.deleteOne()
    return res.status(200).json(new apiresponse(200,coin,"Coin deleted successfully"))
})

export const updaterate=asynchandler(async(req,res)=>{
    const {id}=req.params
    const {rate}=req.body
    const coin=await Coin.findById(id)
    if(!coin){
        throw new apierror(404,"Coin not found")
    }
    
    // Add new rate to the rates array
    coin.rate.push({ rate })
    coin.updatedAt=Date.now()
    await coin.save()
    return res.status(200).json(new apiresponse(200,coin,"Coin rate updated successfully"))
})

export const getusercoins=asynchandler(async(req,res)=>{
   
    const user=await User.findById(req.user.id).populate("coins.coinId")
    if(!user){
        throw new apierror(404,"User not found")
    }
        return res.status(200).json(new apiresponse(200,user.coins,"User coins fetched successfully"))
})
