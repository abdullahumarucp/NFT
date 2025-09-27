import mongoose, { Schema } from "mongoose";

const nftSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  image: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  creator: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  owner: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  bids: [
    {
      price: {
        type: Number,
        required: true,
      },
      bidder: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
      coinId: {
        type: Schema.Types.ObjectId,
        ref: "Coin",
        required: true,
      },
      amount: {
        type: Number,
        required: true,
      },
      createdAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
});

export const NFT = mongoose.model("NFT", nftSchema);
