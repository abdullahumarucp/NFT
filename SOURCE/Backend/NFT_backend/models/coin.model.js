import mongoose,{Schema} from "mongoose";

const coinSchema=new Schema({
    name:{
        type:String,
        required:true
    },
    symbol:{
        type:String,
        required:true
    },
    
  
    rate:[
        {
        rate:Number
        }
    ],  
    currency:{
        type:String,
        enum:["ETH","BTC","USDT"],
    },
    createdAt:{
        type:Date,
        default:Date.now
    },
    updatedAt:{
        type:Date,
        default:Date.now
    }
})

export const Coin=mongoose.model("Coin",coinSchema)
