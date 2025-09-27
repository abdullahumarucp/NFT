import { Stripe } from "stripe";
import mongoose from "mongoose";
import CoinPurchase from "../models/coinPurchase.model.js";
import { Coin } from "../models/coin.model.js";
import Blockchain from "../models/blockchain.model.js";
import { User } from "../models/user.model.js";
import { apierror } from "../utils/apierror.js";
import { apiresponse } from "../utils/responsehandler.js";
import { asynchandler } from "../utils/asynchandler.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const createPurchaseRequest = asynchandler(async (req, res) => {
  try {
    const { coinId, amount } = req.body;
    const userId = req.user?._id;

    console.log("Request body:", { coinId, amount, userId });

    if (!coinId || !amount || !userId) {
      throw new apierror(400, "All fields (coinId, amount, userId) are required");
    }

    if (!mongoose.Types.ObjectId.isValid(coinId)) {
      throw new apierror(400, "Invalid coin ID format");
    }
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new apierror(400, "Invalid user ID format");
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      throw new apierror(400, "Amount must be a positive number");
    }

    const coin = await Coin.findById(coinId);
    if (!coin) {
      throw new apierror(404, "Coin not found");
    }
    console.log("Coin found:", coin);

    const amountToSend = (amount) => {
      if (coin.rate.length === 0) {
        throw new apierror(400, "No rates available for this coin");
      }
      const latestRate = coin.rate[coin.rate.length - 1];
      console.log("Latest rate:", latestRate);
      const totalCents = Math.round(Number((amount * latestRate.rate).toFixed(2)) * 100);
      if (totalCents <= 0) {
        throw new apierror(400, "Calculated amount is invalid");
      }
      return totalCents;
    };

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Purchase ${coin.name}`,
            },
            unit_amount: amountToSend(parsedAmount),
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `http://localhost:3001/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: "http://localhost:3001/cancel",
      metadata: {
        userId: userId.toString(),
        coinId,
        amount: parsedAmount.toString(),
      },
    });

    console.log("Stripe session created:", session.id);

    const purchaseRequest = await CoinPurchase.create({
      userId,
      coinId,
      amount: parsedAmount,
      amountToSend: amountToSend(parsedAmount) / 100,
      stripeSessionId: session.id,
      status: "pending",
      type: "purchase",
    });

    console.log("Purchase request created:", purchaseRequest);

    return res
      .status(201)
      .json(
        new apiresponse(
          201,
          { sessionId: session.id, purchaseRequest },
          "Purchase request created successfully"
        )
      );
  } catch (error) {
    console.error("Error in createPurchaseRequest:", error);
    throw new apierror(
      error.statusCode || 500,
      error.message || "Failed to create purchase request"
    );
  }
});

const verifySession = asynchandler(async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      throw new apierror(400, "Session ID is required");
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    console.log("Retrieved session:", session);

    if (session.payment_status === "paid") {
      const purchase = await CoinPurchase.findOne({
        stripeSessionId: sessionId,
      });
      if (!purchase) {
        throw new apierror(404, "Purchase request not found");
      }

      if (purchase.status === "approved") {
        return res
          .status(200)
          .json(new apiresponse(200, purchase, "Purchase already approved"));
      }

      purchase.status = "approved";
      await purchase.save();

      const user = await User.findById(purchase.userId);
      if (!user) {
        throw new apierror(404, "User not found");
      }

      const coinIndex = user.coins.findIndex(
        (c) => c.coinId.toString() === purchase.coinId.toString()
      );
      if (coinIndex !== -1) {
        user.coins[coinIndex].amount += purchase.amount;
      } else {
        user.coins.push({ coinId: purchase.coinId, amount: purchase.amount });
      }
      await user.save();

      const coin = await Coin.findById(purchase.coinId);
      if (!coin) {
        throw new apierror(404, "Coin not found");
      }

      await Blockchain.create({
        data: {
          userId: purchase.userId,
          coinId: purchase.coinId,
          amount: purchase.amount,
          transaction: "purchase",
          coinrate: coin.rate[coin.rate.length - 1].rate,
        },
      });

      return res
        .status(200)
        .json(new apiresponse(200, purchase, "Payment verified and coins added"));
    } else {
      throw new apierror(400, "Payment not completed");
    }
  } catch (error) {
    console.error("Error in verifySession:", error);
    throw new apierror(
      error.statusCode || 500,
      error.message || "Failed to verify payment"
    );
  }
});

const getBalance = asynchandler(async (req, res) => {
  try {
    const userId = req.user?._id;
    console.log("Fetching balance for user:", userId);

    const user = await User.findById(userId).populate("coins.coinId");
    if (!user) {
      throw new apierror(404, "User not found");
    }

    const balance = await Promise.all(
      user.coins.map(async (coin) => {
        const coinData = await Coin.findById(coin.coinId);
        const lockedCoin = user.lockedCoins.find(
          (lc) => lc.coinId.toString() === coin.coinId.toString()
        );
        return {
          coinId: coin.coinId,
          name: coinData ? coinData.name : "Unknown",
          currency: coinData ? coinData.currency : "Unknown",
          balance: coin.amount,
          locked: lockedCoin ? lockedCoin.amount : 0,
          rate: coinData ? coinData.rate[coinData.rate.length - 1].rate : 0,
        };
      })
    );

    return res
      .status(200)
      .json(new apiresponse(200, balance, "Balance fetched successfully"));
  } catch (error) {
    console.error("Error in getBalance:", error);
    throw new apierror(
      error.statusCode || 500,
      error.message || "Failed to fetch balance"
    );
  }
});

const getEarnings = asynchandler(async (req, res) => {
  try {
    const userId = req.user?._id;

    const purchases = await CoinPurchase.find({
      userId,
      status: "approved",
      type: "sell",
    }).populate("coinId");

    const earnings = purchases.reduce((acc, purchase) => {
      const coinId = purchase.coinId._id.toString();
      const existing = acc.find((e) => e.coinId === coinId);
      const amountInUSD = purchase.amount * purchase.coinId.rate[purchase.coinId.rate.length - 1].rate;

      if (existing) {
        existing.totalEarnings += amountInUSD;
      } else {
        acc.push({
          coinId,
          name: purchase.coinId.name,
          currency: purchase.coinId.currency,
          totalEarnings: amountInUSD,
        });
      }
      return acc;
    }, []);

    return res
      .status(200)
      .json(new apiresponse(200, earnings, "Earnings fetched successfully"));
  } catch (error) {
    console.error("Error in getEarnings:", error);
    throw new apierror(
      error.statusCode || 500,
      error.message || "Failed to fetch earnings"
    );
  }
});

const sellCoin = asynchandler(async (req, res) => {
  try {
    const { coinId, amount } = req.body;
    const userId = req.user?._id;

    if (!coinId || !amount || !userId) {
      throw new apierror(400, "All fields (coinId, amount, userId) are required");
    }

    if (!mongoose.Types.ObjectId.isValid(coinId)) {
      throw new apierror(400, "Invalid coin ID format");
    }
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new apierror(400, "Invalid user ID format");
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      throw new apierror(400, "Amount must be a positive number");
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new apierror(404, "User not found");
    }

    const coin = await Coin.findById(coinId);
    if (!coin) {
      throw new apierror(404, "Coin not found");
    }

    const userCoin = user.coins.find((c) => c.coinId.toString() === coinId.toString());
    if (!userCoin || userCoin.amount < parsedAmount) {
      throw new apierror(400, "Insufficient coin balance");
    }

    userCoin.amount -= parsedAmount;
    if (userCoin.amount === 0) {
      user.coins = user.coins.filter((c) => c.amount > 0);
    }
    await user.save();

    const purchase = await CoinPurchase.create({
      userId,
      coinId,
      amount: parsedAmount,
      amountToSend: parsedAmount * coin.rate[coin.rate.length - 1].rate,
      status: "approved",
      type: "sell",
    });

    await Blockchain.create({
      data: {
        userId,
        coinId,
        amount: parsedAmount,
        transaction: "sell",
        coinrate: coin.rate[coin.rate.length - 1].rate,
      },
    });

    return res
      .status(201)
      .json(new apiresponse(201, purchase, "Coin sold successfully"));
  } catch (error) {
    console.error("Error in sellCoin:", error);
    throw new apierror(
      error.statusCode || 500,
      error.message || "Failed to sell coin"
    );
  }
});

export { createPurchaseRequest, verifySession, getBalance, getEarnings, sellCoin };