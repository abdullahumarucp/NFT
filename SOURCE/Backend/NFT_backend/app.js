import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import userrouter from "./Routes/user.routes.js";
import nftrouter from "./Routes/nft.routes.js";
import coinrouter from "./Routes/coins.routes.js";
import reviewrouter from "./Routes/review.routes.js";
import contactrouter from "./Routes/contact.routes.js";
import blockchainRouter from "./Routes/blockchainRoutes.js";
import coinPurchaseRouter from "./Routes/coinPurchase.routes.js";

const app = express();
app.use(express.static("public"));

const allowedOrigins = [
  ...(process.env.CORS_ORIGIN?.split(",") || []),
  process.env.DASHBOARD_URL,
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true); // allow Postman etc.

      if (!allowedOrigins.includes(origin)) {
        const msg = `CORS blocked. Origin: ${origin} is not allowed.`;
        return callback(new Error(msg), false);
      }

      return callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "Cookie"],
    exposedHeaders: ["Set-Cookie"],
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/v1/user", userrouter);
app.use("/api/v1/nft", nftrouter);
app.use("/api/v1/coins", coinrouter);
app.use("/api/v1/reviews", reviewrouter);
app.use("/api/v1/contact", contactrouter);
app.use("/api/v1/blockchain", blockchainRouter);
app.use("/api/v1/coin-purchase", coinPurchaseRouter);

export { app };
