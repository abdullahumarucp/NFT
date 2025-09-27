import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// Create axios instance with default config
const api = axios.create({
  baseURL: "http://localhost:4000",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Animation variants
const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const Market = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [amount, setAmount] = useState("");
  const [convertedValue, setConvertedValue] = useState("");
  const [coins, setCoins] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState("");

  // Fetch coins only if authenticated
  useEffect(() => {
    if (user && Object.keys(user).length > 0) {
      console.log("User authenticated, fetching coins");
      fetchCoins();
    } else {
      setIsLoading(false); // Allow UI to render without loading state
    }
  }, [user]);

  const fetchCoins = async () => {
    try {
      setIsLoading(true);
      const response = await api.get("/api/v1/coins/getallcoins");
      if (response.data.statuscode === 200) {
        const processedCoins = response.data.data.map((coin) => {
          const rates = coin.rate;
          const currentRate = rates[rates.length - 1]?.rate || 0;
          const previousRate = rates[rates.length - 2]?.rate || currentRate;
          const change = (
            ((currentRate - previousRate) / previousRate) *
            100
          ).toFixed(2);
          return {
            id: coin._id,
            symbol: coin.symbol,
            currency: coin.currency,
            price: currentRate.toFixed(2),
            change: change,
            isPositive: parseFloat(change) >= 0,
          };
        });
        setCoins(processedCoins);
        if (!selectedCurrency && processedCoins.length > 0) {
          setSelectedCurrency(processedCoins[0].currency);
        }
      }
    } catch (error) {
      console.error("Failed to fetch coins:", error);
      if (error.response?.status === 401) {
        console.log("Unauthorized, redirecting to /login");
        navigate("/login", { replace: true });
      }
      toast.error(error.response?.data?.message || "Failed to fetch coins");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (amount && selectedCurrency && user && Object.keys(user).length > 0) {
      const selectedCoin = coins.find(
        (coin) => coin.currency === selectedCurrency
      );
      if (selectedCoin) {
        const rate = parseFloat(selectedCoin.price);
        const usdValue = (parseFloat(amount) * rate).toFixed(2);
        setConvertedValue(usdValue);
      }
    } else {
      setConvertedValue("");
    }
  }, [amount, selectedCurrency, coins, user]);

  const handleAmountChange = (e) => {
    if (!user || Object.keys(user).length === 0) {
      toast.error("Please log in to use the conversion calculator");
      navigate("/login", { replace: true });
      return;
    }
    const value = e.target.value;
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setAmount(value);
    }
  };

  const handleCurrencyChange = (e) => {
    if (!user || Object.keys(user).length === 0) {
      toast.error("Please log in to use the conversion calculator");
      navigate("/login", { replace: true });
      return;
    }
    setSelectedCurrency(e.target.value);
  };

  const handleRefreshClick = () => {
    if (!user || Object.keys(user).length === 0) {
      toast.error("Please log in to refresh market data");
      navigate("/login", { replace: true });
      return;
    }
    fetchCoins();
  };

  return (
    <motion.div
      className="bg-black py-20 px-4"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
    >
      <div className="max-w-5xl mx-auto">
        <motion.h2
          className="text-4xl sm:text-5xl font-extrabold text-white mb-12 text-center"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Crypto Market
        </motion.h2>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto"></div>
            <p className="text-gray-400 mt-4">Loading market data...</p>
          </div>
        ) : !user || Object.keys(user).length === 0 ? (
          <div className="text-center py-12 text-white">
            <p>
              Please{" "}
              <a
                href="/login"
                className="text-purple-500 hover:text-purple-400"
              >
                log in
              </a>{" "}
              to view market data.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {coins.map((coin) => (
              <motion.div
                key={coin.id}
                className="border border-gray-700 rounded-2xl p-6 backdrop-blur-sm bg-black/30 hover:bg-black/50 transition-all duration-300 shadow-lg hover:shadow-xl"
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <img
                      src={`http://localhost:4000/${coin.symbol}`}
                      alt={coin.currency}
                      className="w-12 h-12 rounded-full object-cover"
                      onError={(e) => {
                        e.target.src =
                          "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiM0QjU1NjMiLz48dGV4dCB4PSI1MCIgeT0iNTAiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNGRkZGRkYiIGZvbnQtc2l6ZT0iNDBweCI+Q1I8L3RleHQ+PC9zdmc+";
                      }}
                    />
                    <div>
                      <h3 className="text-xl font-bold text-white">
                        {coin.currency}
                      </h3>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-semibold text-white">
                      ${coin.price}
                    </p>
                    <p
                      className={`text-sm ${
                        coin.isPositive ? "text-green-500" : "text-red-500"
                      }`}
                    >
                      {coin.isPositive ? "+" : ""}
                      {coin.change}%
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Conversion Calculator */}
        <motion.div
          className="border border-gray-700 rounded-2xl p-8 backdrop-blur-sm bg-black/30 shadow-lg"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h3 className="text-3xl font-bold text-white mb-8">
            Conversion Calculator
          </h3>
          <div className="space-y-6">
            <div>
              <label className="block text-white mb-2 text-lg font-medium">
                Select Currency
              </label>
              <select
                value={selectedCurrency}
                onChange={handleCurrencyChange}
                className="w-full px-4 py-3 rounded-lg bg-gray-900 border border-gray-600 text-gray-300 focus:outline-none focus:border-purple-500 transition-all duration-300"
                disabled={!user || Object.keys(user).length === 0}
              >
                {coins.length > 0 ? (
                  coins.map((coin) => (
                    <option key={coin.id} value={coin.currency}>
                      {coin.currency}
                    </option>
                  ))
                ) : (
                  <option value="">Log in to view currencies</option>
                )}
              </select>
            </div>
            <div>
              <label className="block text-white mb-2 text-lg font-medium">
                Amount in {selectedCurrency || "Currency"}
              </label>
              <input
                type="text"
                value={amount}
                onChange={handleAmountChange}
                placeholder="Enter amount"
                className="w-full px-4 py-3 rounded-lg bg-gray-900 border border-gray-600 text-gray-300 focus:outline-none focus:border-purple-500 placeholder-gray-500 transition-all duration-300"
                disabled={!user || Object.keys(user).length === 0}
              />
            </div>
            <div>
              <label className="block text-white mb-2 text-lg font-medium">
                Converted Value (USD)
              </label>
              <div className="w-full px-4 py-3 rounded-lg bg-gray-900 border border-gray-600 text-gray-300">
                {convertedValue ? `$${convertedValue}` : "Log in to convert"}
              </div>
            </div>
          </div>
        </motion.div>

        {/* View More Button */}
        <div className="text-center mt-8">
          <motion.button
            onClick={handleRefreshClick}
            className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-full font-semibold transition-all duration-300 transform hover:scale-105"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            disabled={!user || Object.keys(user).length === 0}
          >
            Refresh Market Data
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default Market;
