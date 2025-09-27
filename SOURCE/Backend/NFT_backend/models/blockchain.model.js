import mongoose from "mongoose";

const blockchainSchema = new mongoose.Schema({
  data: {
    bidder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    transaction: {
      type: String,
    },
    coinId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Coin",
    },
    bidAmount: {
      type: Number,
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Blockchain", blockchainSchema);
