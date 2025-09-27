import mongoose, { Schema } from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const userSchema = new Schema(
  {
    fullname: {
      type: String,
      required: true,
      lowercase: true,
    },
    profile: {
      type: String,
      default: "",
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    nfts: [
      {
        type: Schema.Types.ObjectId,
        ref: "NFT",
      },
    ],
    coins: [
      {
        coinId: {
          type: Schema.Types.ObjectId,
          ref: "Coin",
          required: true,
        },
        amount: {
          type: Number,
          required: true,
          default: 0,
        },
      },
    ],
    lockedCoins: [
      {
        coinId: {
          type: Schema.Types.ObjectId,
          ref: "Coin",
          required: true,
        },
        amount: {
          type: Number,
          required: true,
          default: 0,
        },
      },
    ],
    verified: {
      type: Boolean,
      default: false,
    },
    verificationcode: {
      type: String,
    },
    forgetpasswordotp: {
      type: String,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.isPasswordCorrect = async function (password) {
  return await bcrypt.compare(password, this.password);
};

userSchema.methods.generateaccesstoken = function () {
  return jwt.sign(
    {
      id: this._id,
      role: this.role,
      email: this.email,
      fullname: this.fullname,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRY }
  );
};

export const User = mongoose.model("User", userSchema);
