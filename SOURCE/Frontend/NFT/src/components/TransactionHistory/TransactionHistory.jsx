import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import Navbar from "../Navbar/Navbar";


const api = axios.create({
  baseURL: "http://localhost:4000/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const TransactionHistory = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [coinPurchases, setCoinPurchases] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [nftDetails, setNftDetails] = useState({});
  const [userDetails, setUserDetails] = useState({});
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!user?._id) {
      toast.error("Please log in to view transaction history");
      setIsLoading(false);
      return;
    }
    fetchTransactions();
    fetchCoinPurchases();
  }, [user]);

  const fetchTransactions = async () => {
    try {
      const response = await api.get("/blockchain", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data) {
        const userTransactions = response.data.filter((block) => {
          if (block.data === "Genesis Block") return false;
          const data = block.data;
          return (
            data.bidder === user?._id ||
            data.fromOwner === user?._id ||
            data.toOwner === user?.email
          );
        });

        userTransactions.sort((a, b) => b.timestamp - a.timestamp);
        setTransactions(userTransactions);
        await fetchTransactionDetails(userTransactions);
      }
    } catch (error) {
      console.error("Failed to fetch blockchain transactions:", error);
      toast.error("Failed to fetch blockchain transaction history");
    }
  };

  const fetchCoinPurchases = async () => {
    try {
      console.log(
        "Fetching coin purchases with token:",
        token ? "Bearer <token>" : "No token"
      );
      const response = await api.get("/coin-purchase/user", {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Coin purchase response:", response.data);
      if (response.data.statuscode === 200) {
        const sortedPurchases = response.data.data.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setCoinPurchases(sortedPurchases);
      }
    } catch (error) {
      console.error("Failed to fetch coin purchases:", {
        message: error.message,
        status: error.response?.status,
        response: error.response?.data,
      });
      if (error.response?.status === 404) {
        toast.error(
          "Coin purchase history endpoint not found. Please contact support."
        );
      } else {
        toast.error("Failed to fetch coin purchase history");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTransactionDetails = async (transactions) => {
    const nftIds = new Set();
    const userIds = new Set();
    const userEmails = [];

    transactions.forEach((block) => {
      const data = block.data;
      if (data.nftId) nftIds.add(data.nftId);
      if (data.bidder) userIds.add(data.bidder);
      if (data.fromOwner) userIds.add(data.fromOwner);
      if (data.toOwner) {
        if (data.toOwner.includes("@")) {
          userEmails.push(data.toOwner);
        } else {
          userIds.add(data.toOwner);
        }
      }
    });

    try {
      const nftResponse = await api.get("/nft/all", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (nftResponse.data.statuscode === 200) {
        const nftMap = {};
        nftResponse.data.data.forEach((nft) => {
          if (nftIds.has(nft._id)) {
            const bidderMap = {};
            if (nft.bids) {
              nft.bids.forEach((bid) => {
                if (bid.bidder) {
                  bidderMap[bid.bidder._id] = bid.bidder;
                }
              });
            }
            nftMap[nft._id] = {
              ...nft,
              bidderMap,
            };
          }
        });
        setNftDetails(nftMap);
      }
    } catch (error) {
      console.error("Failed to fetch NFT details:", error);
    }

    try {
      const userMap = {};

      for (const userId of userIds) {
        try {
          const userResponse = await api.get(`/user/getuserbyid/${userId}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (userResponse.data.user) {
            userMap[userId] = userResponse.data.user;
            userMap[userResponse.data.user.email] = userResponse.data.user;
          }
        } catch (error) {
          console.error(`Failed to fetch user by ID ${userId}:`, error);
        }
      }

      for (const email of userEmails) {
        try {
          const userResponse = await api.get(`/user/getuserbyemail/${email}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (userResponse.data.user) {
            userMap[email] = userResponse.data.user;
            userMap[userResponse.data.user._id] = userResponse.data.user;
          }
        } catch (error) {
          console.error(`Failed to fetch user by email ${email}:`, error);
        }
      }

      setUserDetails(userMap);
    } catch (error) {
      console.error("Failed to fetch user details:", error);
    }
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getTransactionType = (data, isPurchase = false) => {
    if (isPurchase) {
      return "Coin Purchase";
    }
    if (data.transaction === "bid") {
      return "Bid";
    } else if (data.transaction === "transfer") {
      return data.fromOwner === user?._id ? "Sent NFT" : "Received NFT";
    }
    return "Unknown";
  };

  const getTransactionDetails = (data, isPurchase = false) => {
    if (isPurchase) {
      return `Purchased ${data.amount} ${
        data.coinId?.name || "Coin"
      } for $${data.amountToSend?.toFixed(2)} USD`;
    }
    if (data.transaction === "bid") {
      const nft = nftDetails[data.nftId];
      const bidder = nft?.bidderMap?.[data.bidder] || userDetails[data.bidder];
      return `Bid ${data.bidAmount} coins on ${nft?.name || "NFT"} by ${
        bidder?.email || "Unknown User"
      }`;
    } else if (data.transaction === "transfer") {
      const nft = nftDetails[data.nftId];
      const fromUser = userDetails[data.fromOwner];
      const toUserDetails = userDetails[data.toOwner];
      const toUserDisplay =
        data.toOwner === user?.email
          ? "you"
          : toUserDetails?.email || toUserDetails?.fullname || data.toOwner;

      if (data.fromOwner === user?._id) {
        return `Transferred ${nft?.name || "NFT"} to ${toUserDisplay}`;
      } else {
        return `Received ${nft?.name || "NFT"} from ${
          fromUser?.email || fromUser?.fullname || data.fromOwner
        }`;
      }
    }
    return "Unknown transaction";
  };

  const combinedTransactions = [
    ...transactions.map((t) => ({ ...t, isPurchase: false })),
    ...coinPurchases.map((p) => ({
      _id: p._id,
      timestamp: new Date(p.createdAt).getTime(),
      data: {
        transaction: "purchase",
        coinId: p.coinId?._id,
        amount: p.amount,
        amountToSend: p.amountToSend,
        status: p.status,
        stripeSessionId: p.stripeSessionId,
      },
      isPurchase: true,
    })),
  ].sort((a, b) => b.timestamp - a.timestamp);

  const filteredTransactions = combinedTransactions.filter((item) => {
    if (filter === "all") return true;
    if (filter === "purchases") return item.isPurchase;
    return !item.isPurchase && item.data.transaction === filter;
  });

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <div className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-5xl font-bold text-white mb-8">
            Transaction History
          </h1>

          <div className="flex flex-wrap gap-4 mb-8">
            <button
              onClick={() => setFilter("all")}
              className={`px-6 py-2 rounded-lg transition duration-300 ${
                filter === "all"
                  ? "bg-purple-600 text-white"
                  : "bg-gray-800 text-white hover:bg-gray-700"
              }`}
            >
              All Transactions
            </button>
            <button
              onClick={() => setFilter("bid")}
              className={`px-6 py-2 rounded-lg transition duration-300 ${
                filter === "bid"
                  ? "bg-purple-600 text-white"
                  : "bg-gray-800 text-white hover:bg-gray-700"
              }`}
            >
              Bids
            </button>
            <button
              onClick={() => setFilter("transfer")}
              className={`px-6 py-2 rounded-lg transition duration-300 ${
                filter === "transfer"
                  ? "bg-purple-600 text-white"
                  : "bg-gray-800 text-white hover:bg-gray-700"
              }`}
            >
              Transfers
            </button>
            <button
              onClick={() => setFilter("purchases")}
              className={`px-6 py-2 rounded-lg transition duration-300 ${
                filter === "purchases"
                  ? "bg-purple-600 text-white"
                  : "bg-gray-800 text-white hover:bg-gray-700"
              }`}
            >
              Coin Purchases
            </button>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto"></div>
              <p className="text-gray-400 mt-4">Loading transactions...</p>
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-400">No transactions found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTransactions.map((item) => (
                <div
                  key={item._id}
                  className="bg-gray-900 rounded-xl p-6 border border-gray-800 hover:border-purple-500 transition duration-300"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`px-3 py-1 rounded-full text-sm ${
                            item.isPurchase
                              ? "bg-purple-500/20 text-purple-400"
                              : item.data.transaction === "bid"
                              ? "bg-blue-500/20 text-blue-400"
                              : "bg-green-500/20 text-green-400"
                          }`}
                        >
                          {getTransactionType(item.data, item.isPurchase)}
                        </span>
                        <span className="text-gray-400 text-sm">
                          {formatDate(item.timestamp)}
                        </span>
                      </div>
                      <p className="text-white text-lg">
                        {getTransactionDetails(item.data, item.isPurchase)}
                      </p>
                      {item.isPurchase ? (
                        <div className="mt-2 text-sm text-gray-400">
                          <p>Status: {item.data.status}</p>
                          <p>Transaction ID: {item.data.stripeSessionId}</p>
                        </div>
                      ) : item.data.transaction === "bid" ? (
                        <p className="text-gray-400 mt-2">
                          Rate: ${item.data.coinrate}
                        </p>
                      ) : (
                        item.data.transaction === "transfer" && (
                          <div className="mt-2 text-sm text-gray-400">
                            {item.data.fromOwner === user?._id ? (
                              <p>
                                To:{" "}
                                {userDetails[item.data.toOwner]?.email ||
                                  item.data.toOwner}
                              </p>
                            ) : (
                              <p>
                                From:{" "}
                                {userDetails[item.data.fromOwner]?.email ||
                                  item.data.fromOwner}
                              </p>
                            )}
                          </div>
                        )
                      )}
                    </div>
                    {!item.isPurchase && nftDetails[item.data.nftId]?.image && (
                      <img
                        src={`http://localhost:4000/${
                          nftDetails[item.data.nftId].image
                        }`}
                        alt="NFT"
                        className="w-20 h-20 rounded-lg object-cover"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TransactionHistory;
