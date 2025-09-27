import mongoose from "mongoose";

const coinPurchaseSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  coinId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Coin",
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  amountToSend: {
    type: Number,
    required: true,
  },
  stripeSessionId: {
    type: String,
    required: false,
  },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
  type: {
    type: String,
    enum: ["purchase", "sell"],
    required: true,
  },
  adminRemarks: {
    type: String,
    default: "",
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  verifiedAt: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("CoinPurchase", coinPurchaseSchema);
