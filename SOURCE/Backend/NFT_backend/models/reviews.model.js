import mongoose,{Schema} from 'mongoose'

const reviewschema=new Schema({
    user:{
        type:Schema.Types.ObjectId,
        ref:'User'
    },
    ratings:{
        type:Number
    },
    review:{
        type:String
    }
})

export const Review=mongoose.model('Review',reviewschema)