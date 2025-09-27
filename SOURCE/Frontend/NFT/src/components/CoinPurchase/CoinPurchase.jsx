import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import Navbar from "../Navbar/Navbar";
import { loadStripe } from "@stripe/stripe-js";

// Initialize Stripe with your test public key
const stripePromise = loadStripe(
  "pk_test_51QtUl8FvQiCqs5j4FNTclzHoRfup02G2upmTXVpMJshUcvLj0qB5dHyE79KH8alVeRpagRL83cq9U2avT8ExOYgs00Wn32fNVw"
);

// Create axios instance with default config
const api = axios.create({
  baseURL: "http://localhost:4000",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const CoinPurchase = () => {
  const { user } = useAuth();
  const [coins, setCoins] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCoin, setSelectedCoin] = useState(null);
  const [amount, setAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchCoins();
  }, []);

  const fetchCoins = async () => {
    try {
      const response = await api.get("/api/v1/coins/getallcoins", {
        withCredentials: true,
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.statuscode === 200) {
        const coinsWithLatestRate = response.data.data.map((coin) => ({
          ...coin,
          latestRate: coin.rate[coin.rate.length - 1]?.rate || 0,
        }));
        setCoins(coinsWithLatestRate);
      }
    } catch (error) {
      console.error("Failed to fetch coins:", error);
      toast.error("Failed to fetch coins");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCoinSelect = (coin) => {
    setSelectedCoin(coin);
    setAmount("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return; // Prevent multiple submissions
    if (!selectedCoin || !amount) {
      toast.error("Please select a coin and enter an amount");
      return;
    }
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    if (!user?._id) {
      console.error("User ID missing:", user);
      toast.error("Please log in to make a purchase");
      return;
    }
    console.log("Submitting:", {
      coinId: selectedCoin._id,
      amount: parsedAmount,
      userId: user._id,
      token,
    });
    setIsSubmitting(true);
    try {
      const response = await api.post(
        "/api/v1/coin-purchase/create",
        {
          coinId: selectedCoin._id,
          amount: parsedAmount,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      console.log("Response data:", response.data);
      if (response.data.statuscode === 201) {
        const { sessionId } = response.data.data; // Extract sessionId
        const stripe = await stripePromise;
        const { error } = await stripe.redirectToCheckout({
          sessionId: sessionId, // Use sessionId, not clientSecret
        });
        if (error) {
          throw new Error(error.message);
        }
      }
    } catch (error) {
      console.error("Purchase error:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        headers: error.response?.headers,
      });
      toast.error(
        error.response?.data?.message || "Failed to initiate payment"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-80px)]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <div className="pt-24 px-4 pb-12">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-8">Purchase Coins</h1>

          {/* Coins Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {coins.map((coin) => (
              <div
                key={coin._id}
                onClick={() => handleCoinSelect(coin)}
                className={`p-6 rounded-2xl border cursor-pointer transition duration-300 ${
                  selectedCoin?._id === coin._id
                    ? "border-purple-500 bg-purple-900/20"
                    : "border-gray-800 hover:border-purple-500/50"
                }`}
              >
                <div className="flex items-center gap-4 mb-4">
                  <img
                    src={`http://localhost:4000/${coin.symbol}`}
                    alt={coin.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h3 className="text-xl font-bold text-white">
                      {coin.name}
                    </h3>
                    <p className="text-gray-400">{coin.currency}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-gray-400">Latest Rate</p>
                  <p className="text-2xl font-bold text-purple-500">
                    {coin.latestRate} {coin.currency}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Purchase Form */}
          {selectedCoin && (
            <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
              <h2 className="text-2xl font-bold text-white mb-6">
                Purchase {selectedCoin.name}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-gray-400 mb-2">
                    Amount to Purchase
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-800 rounded-lg border border-gray-700 text-white focus:outline-none focus:border-purple-500"
                    placeholder="Enter amount"
                    min="0"
                    step="0.01"
                    required
                  />
                  {amount && (
                    <p className="mt-2 text-gray-400">
                      Total: $
                      {(parseFloat(amount) * selectedCoin.latestRate).toFixed(
                        2
                      )}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-semibold transition duration-300 disabled:opacity-50"
                >
                  {isSubmitting ? "Processing..." : "Pay with Stripe"}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoinPurchase;
