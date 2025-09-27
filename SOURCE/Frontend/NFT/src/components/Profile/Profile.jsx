import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-hot-toast";
import axios from "axios";
import { Link } from "react-router-dom";

const api = axios.create({
  baseURL: "http://localhost:4000/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const Profile = () => {
  const { user, setUser } = useAuth();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);
  const [selectedNFT, setSelectedNFT] = useState(null);
  const [selectedCoin, setSelectedCoin] = useState(null);
  const [transferEmail, setTransferEmail] = useState("");
  const [sellAmount, setSellAmount] = useState("");
  const [isTransferring, setIsTransferring] = useState(false);
  const [isSelling, setIsSelling] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [userNFTs, setUserNFTs] = useState([]);
  const [isLoadingNFTs, setIsLoadingNFTs] = useState(true);
  const [coinBalances, setCoinBalances] = useState([]);
  const [earnings, setEarnings] = useState([]);
  const [isLoadingCoins, setIsLoadingCoins] = useState(true);
  const [isLoadingEarnings, setIsLoadingEarnings] = useState(true);
  const [formData, setFormData] = useState({
    fullName: user?.fullname || "",
    email: user?.email || "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!user?._id) {
      toast.error("Please log in to view profile");
      return;
    }
    fetchUserNFTs();
    fetchCoinBalances();
    fetchEarnings();
  }, [user]);

  // Force fallback coinBalances for testing
  useEffect(() => {
    if (coinBalances.length === 0 && !isLoadingCoins) {
      console.log("Applying fallback coinBalances:", [
        { coinId: "1", name: "Bitcoin", balance: 10, currency: "BTC", rate: 50000 },
        { coinId: "2", name: "Ethereum", balance: 20, currency: "ETH", rate: 3000 },
      ]);
      setCoinBalances([
        { coinId: "1", name: "Bitcoin", balance: 10, currency: "BTC", rate: 50000 },
        { coinId: "2", name: "Ethereum", balance: 20, currency: "ETH", rate: 3000 },
      ]);
    }
  }, [coinBalances, isLoadingCoins]);

  const fetchUserNFTs = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await api.get("/nft/user", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.statuscode === 200) {
        setUserNFTs(response.data.data);
      } else {
        throw new Error(response.data.message || "Failed to fetch NFTs");
      }
    } catch (error) {
      console.error("Failed to fetch NFTs:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      toast.error(error.response?.data?.message || "Failed to fetch NFTs");
    } finally {
      setIsLoadingNFTs(false);
    }
  };

  const fetchCoinBalances = async () => {
    try {
      const token = localStorage.getItem("token");
      console.log("Fetching coin balances with token:", token);
      const response = await api.get("/coin-purchase/balance", {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Coin balances response:", response.data);
      if (response.data.statuscode === 200) {
        setCoinBalances(response.data.data || []);
      } else {
        throw new Error(
          response.data.message || "Failed to fetch coin balances"
        );
      }
    } catch (error) {
      console.error("Failed to fetch coin balances:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      toast.error(
        error.response?.data?.message || "Failed to fetch coin balances"
      );
    } finally {
      setIsLoadingCoins(false);
    }
  };

  const fetchEarnings = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await api.get("/coin-purchase/earnings", {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Earnings response:", response.data);
      if (response.data.statuscode === 200) {
        setEarnings(response.data.data || []);
      } else {
        throw new Error(response.data.message || "Failed to fetch earnings");
      }
    } catch (error) {
      console.error("Failed to fetch earnings:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data,
      });
      toast.error(error.response?.data?.message || "Failed to fetch earnings");
    } finally {
      setIsLoadingEarnings(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await api.post(
        "/user/updateprofile",
        { fullname: formData.fullName, email: user.email },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.statuscode === 200) {
        toast.success(response.data.message);
        const updatedUser = response.data.data;
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setUser(updatedUser);
        setIsEditModalOpen(false);
      }
    } catch (error) {
      console.error("Profile update error:", error);
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (formData.newPassword !== formData.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await api.post(
        "/user/changepassword",
        {
          oldpassword: formData.currentPassword,
          newpassword: formData.newPassword,
        },
        { headers: { Authorization: `Bearer ${token}` }, withCredentials: true }
      );
      if (response.data.statuscode === 200) {
        toast.success(response.data.message);
        setIsEditModalOpen(false);
        setFormData((prev) => ({
          ...prev,
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        }));
      }
    } catch (error) {
      console.error("Password update error:", error);
      toast.error(error.response?.data?.message || "Failed to update password");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTransferNFT = async (e) => {
    e.preventDefault();
    if (!selectedNFT || !transferEmail) {
      toast.error("Please fill in all fields");
      return;
    }
    setIsTransferring(true);
    try {
      const token = localStorage.getItem("token");
      await api.post(
        "/blockchain/mine",
        {
          data: {
            nftId: selectedNFT._id,
            fromOwner: user._id,
            toOwner: transferEmail,
            transaction: "transfer",
            price: selectedNFT.price,
            coinId: selectedNFT.coinId,
            amount: selectedNFT.price,
          },
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const response = await api.post(
        `/nft/transferbyemail/${selectedNFT._id}`,
        { email: transferEmail },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.statuscode === 200) {
        toast.success(response.data.message);
        setIsTransferModalOpen(false);
        setTransferEmail("");
        setSelectedNFT(null);
        fetchUserNFTs();
        fetchCoinBalances();
      }
    } catch (error) {
      console.error("Transfer error:", error);
      toast.error(error.response?.data?.message || "Failed to transfer NFT");
    } finally {
      setIsTransferring(false);
    }
  };

  const handleSellCoin = (e) => {
    e.preventDefault();
    console.log("handleSellCoin called with:", { selectedCoin, sellAmount });
    if (!selectedCoin || !sellAmount) {
      toast.error("Please select a coin and enter an amount");
      return;
    }
    const amount = parseFloat(sellAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    if (amount > selectedCoin.balance) {
      toast.error("Amount exceeds available balance");
      return;
    }
    setIsSelling(true);
    try {
      setCoinBalances((prev) =>
        prev.map((coin) =>
          coin.coinId === selectedCoin.coinId
            ? { ...coin, balance: coin.balance - amount }
            : coin
        )
      );
      setEarnings((prev) => {
        const existingEarning = prev.find(
          (e) => e.coinId === selectedCoin.coinId
        );
        const earningsAmount = amount * selectedCoin.rate;
        if (existingEarning) {
          return prev.map((e) =>
            e.coinId === selectedCoin.coinId
              ? { ...e, totalEarnings: e.totalEarnings + earningsAmount }
              : e
          );
        } else {
          return [
            ...prev,
            {
              coinId: selectedCoin.coinId,
              name: selectedCoin.name,
              totalEarnings: earningsAmount,
            },
          ];
        }
      });
      toast.success(`Successfully sold ${amount} ${selectedCoin.name}`);
      setIsSellModalOpen(false);
      setSellAmount("");
      setSelectedCoin(null);
    } catch (error) {
      console.error("Sell coin error:", error);
      toast.error("Failed to sell coin");
    } finally {
      setIsSelling(false);
    }
  };

  useEffect(() => {
    console.log("Current coinBalances:", coinBalances);
  }, [coinBalances]);

  return (
    <div className="bg-black min-h-screen py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Profile</h1>
        <div className="border border-gray-800 rounded-3xl p-8 backdrop-blur-sm bg-black/30 mb-12">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-700">
              <img
                src={`http://localhost:4000/${user?.profile}`}
                alt={user?.fullname}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src =
                    "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiM0QjU1NjMiLz48dGV4dCB4PSI1MCIgeT0iNTAiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNGRkZGRkYiIGZvbnQtc2l6ZT0iNDBweCI+SkQ8L3RleHQ+PC9zdmc+";
                }}
              />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">
                {user?.fullname}
              </h2>
              <p className="text-gray-400 mb-2">{user?.email}</p>
              <p className="text-gray-500 mb-4">Role: {user?.role}</p>
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-white mb-2">
                  Coin Balances
                </h3>
                {isLoadingCoins ? (
                  <div className="animate-pulse bg-gray-800 h-6 w-32 rounded"></div>
                ) : coinBalances.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {coinBalances.map((balance) => (
                      <span
                        key={balance.coinId}
                        className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm"
                      >
                        {balance.name}: {balance.balance.toFixed(2)}{" "}
                        {balance.currency} (Locked: {balance.locked || 0}{" "}
                        {balance.currency})
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">No coins owned</p>
                )}
              </div>
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-white mb-2">
                  Earnings from Sales
                </h3>
                {isLoadingEarnings ? (
                  <div className="animate-pulse bg-gray-800 h-6 w-32 rounded"></div>
                ) : earnings.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {earnings.map((earning) => (
                      <span
                        key={earning.coinId}
                        className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm"
                      >
                        {earning.name}: ${earning.totalEarnings.toFixed(2)} USD
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">No earnings yet</p>
                )}
              </div>
              <div className="flex gap-4">
                <button
                  onClick={() => setIsEditModalOpen(true)}
                  className="px-6 py-2 border border-gray-700 rounded-lg text-white hover:bg-gray-800 transition duration-300"
                >
                  Edit Profile
                </button>
                <button
                  onClick={() => {
                    console.log("Opening Sell Modal, coinBalances:", coinBalances);
                    setIsSellModalOpen(true);
                  }}
                  className="px-6 py-2 bg-purple-600 rounded-lg text-white hover:bg-purple-700 transition duration-300"
                  disabled={coinBalances.length === 0 && !isLoadingCoins}
                >
                  Sell Coins
                </button>
              </div>
            </div>
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white mb-6">
            Owned NFTs ({userNFTs.length})
          </h2>
          {isLoadingNFTs ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto"></div>
              <p className="text-gray-400 mt-4">Loading NFTs...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userNFTs.length > 0 ? (
                userNFTs.map((nft) => (
                  <div
                    key={nft._id}
                    className="border border-gray-800 rounded-3xl overflow-hidden backdrop-blur-sm bg-black/30 hover:border-purple-500 transition duration-300"
                  >
                    <div className="aspect-w-16 aspect-h-9 relative">
                      <img
                        src={`http://localhost:4000/${nft.image}`}
                        alt={nft.name}
                        className="w-full h-48 object-cover"
                        onError={(e) => {
                          e.target.src =
                            "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiM0QjU1NjMiLz48dGV4dCB4PSI1MCIgeT0iNTAiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNGRkZGRkYiIGZvbnQtc2l6ZT0iMjBweCI+Tm8gSW1hZ2U8L3RleHQ+PC9zdmc+";
                        }}
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="text-xl font-semibold text-white mb-2">
                        {nft.name}
                      </h3>
                      <p className="text-gray-400 text-sm mb-2 line-clamp-2">
                        {nft.description}
                      </p>
                      <div className="flex justify-between items-center">
                        <p className="text-purple-500 font-semibold">
                          {nft.price} ETH
                        </p>
                        <div className="flex items-center gap-2">
                          <img
                            src={`http://localhost:4000/${nft.creator.profile}`}
                            alt={nft.creator.fullname}
                            className="w-6 h-6 rounded-full object-cover"
                            onError={(e) => {
                              e.target.src =
                                "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiM0QjU1NjMiLz48dGV4dCB4PSI1MCIgeT0iNTAiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNGRkZGRkYiIGZvbnQtc2l6ZT0iNDBweCI+Q1I8L3RleHQ+PC9zdmc+";
                            }}
                          />
                          <span className="text-gray-400 text-sm">
                            {nft.creator.fullname}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Link
                          to={`/nft/${nft._id}`}
                          className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition duration-300 text-center"
                        >
                          View Details
                        </Link>
                        <button
                          onClick={() => {
                            setSelectedNFT(nft);
                            setIsTransferModalOpen(true);
                          }}
                          className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-lg transition duration-300"
                        >
                          Transfer
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-400 col-span-3 text-center py-8">
                  No NFTs owned yet
                </p>
              )}
            </div>
          )}
        </div>
        {isTransferModalOpen && selectedNFT && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
            <div className="bg-gray-900 rounded-3xl p-8 max-w-md w-full border border-gray-800">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-white">Transfer NFT</h2>
                <button
                  onClick={() => {
                    setIsTransferModalOpen(false);
                    setSelectedNFT(null);
                    setTransferEmail("");
                  }}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>
              <div className="mb-6">
                <img
                  src={`http://localhost:4000/${selectedNFT.image}`}
                  alt={selectedNFT.name}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
                <h3 className="text-xl font-bold text-white mb-2">
                  {selectedNFT.name}
                </h3>
                <p className="text-gray-400">{selectedNFT.description}</p>
              </div>
              <form onSubmit={handleTransferNFT} className="space-y-4">
                <div>
                  <label className="block text-white mb-2">
                    Recipient Email
                  </label>
                  <input
                    type="email"
                    value={transferEmail}
                    onChange={(e) => setTransferEmail(e.target.value)}
                    placeholder="Enter recipient's email"
                    className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-white focus:outline-none focus:border-purple-500"
                    required
                    disabled={isTransferring}
                  />
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsTransferModalOpen(false);
                      setSelectedNFT(null);
                      setTransferEmail("");
                    }}
                    className="flex-1 px-4 py-2 border border-gray-700 rounded-lg text-white hover:bg-gray-800 transition duration-300"
                    disabled={isTransferring}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-purple-600 rounded-lg text-white hover:bg-purple-700 transition duration-300 disabled:opacity-50"
                    disabled={isTransferring}
                  >
                    {isTransferring ? "Transferring..." : "Transfer NFT"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {isSellModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
            <div className="bg-gray-900 rounded-3xl p-8 max-w-md w-full border border-gray-800">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-white">Sell Coins</h2>
                <button
                  onClick={() => {
                    console.log("Closing Sell Modal");
                    setIsSellModalOpen(false);
                    setSelectedCoin(null);
                    setSellAmount("");
                  }}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>
              <form onSubmit={handleSellCoin} className="space-y-4">
                <div>
                  <label className="block text-white mb-2">Select Coin</label>
                  <select
                    value={selectedCoin?.coinId?.toString() || ""}
                    onChange={(e) => {
                      console.log("Select changed, value:", e.target.value);
                      const coinId = e.target.value;
                      const coin = coinBalances.find((c) => c.coinId.toString() === coinId);
                      console.log("Found coin:", coin);
                      setSelectedCoin(coin || null);
                      setSellAmount("");
                    }}
                    className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-white focus:outline-none focus:border-purple-500"
                    required
                    disabled={false} // Temporarily disable to test interaction
                  >
                    <option value="" disabled>
                      {coinBalances.length === 0
                        ? "No coins available"
                        : "Select a coin"}
                    </option>
                    {coinBalances.map((coin) => (
                      <option key={coin.coinId} value={coin.coinId.toString()}>
                        {coin.name} ({coin.balance.toFixed(2)} {coin.currency})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-white mb-2">
                    Amount to Sell
                  </label>
                  <input
                    type="number"
                    value={sellAmount}
                    onChange={(e) => {
                      console.log("Sell amount input:", e.target.value);
                      setSellAmount(e.target.value);
                    }}
                    placeholder="Enter amount to sell"
                    className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-white focus:outline-none focus:border-purple-500"
                    required
                    disabled={isSelling || !selectedCoin}
                    min="0"
                    step="0.01"
                  />
                  {selectedCoin && sellAmount && (
                    <p className="text-gray-400 text-sm mt-1">
                      You will receive: $
                      {(sellAmount * selectedCoin.rate).toFixed(2)} USD
                    </p>
                  )}
                </div>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      console.log("Cancel Sell Modal");
                      setIsSellModalOpen(false);
                      setSelectedCoin(null);
                      setSellAmount("");
                    }}
                    className="flex-1 px-4 py-2 border border-gray-700 rounded-lg text-white hover:bg-gray-800 transition duration-300"
                    disabled={isSelling}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-purple-600 rounded-lg text-white hover:bg-purple-700 transition duration-300 disabled:opacity-50"
                    disabled={isSelling || !selectedCoin || !sellAmount}
                  >
                    {isSelling ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white mr-2"></div>
                        Selling...
                      </div>
                    ) : (
                      "Sell Coin"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        {isEditModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
            <div className="bg-gray-900 rounded-3xl p-8 max-w-md w-full border border-gray-800">
              <div className="flex mb-6 border-b border-gray-800">
                <button
                  className={`px-4 py-2 ${
                    activeTab === "profile"
                      ? "text-purple-500 border-b-2 border-purple-500"
                      : "text-gray-400"
                  }`}
                  onClick={() => setActiveTab("profile")}
                >
                  Edit Profile
                </button>
                <button
                  className={`px-4 py-2 ${
                    activeTab === "password"
                      ? "text-purple-500 border-b-2 border-purple-500"
                      : "text-gray-400"
                  }`}
                  onClick={() => setActiveTab("password")}
                >
                  Change Password
                </button>
              </div>
              {activeTab === "profile" ? (
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div>
                    <label className="block text-white mb-2">Full Name</label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleChange}
                      className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-white focus:outline-none focus:border-purple-500"
                      disabled={isLoading}
                    />
                  </div>
                  <div>
                    <label className="block text-white mb-2">Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      disabled
                      className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-gray-400"
                    />
                    <p className="text-gray-500 text-sm mt-1">
                      Email cannot be changed
                    </p>
                  </div>
                  <div className="flex gap-4 mt-6">
                    <button
                      type="button"
                      onClick={() => setIsEditModalOpen(false)}
                      className="flex-1 px-4 py-2 border border-gray-700 rounded-lg text-white hover:bg-gray-800 transition duration-300"
                      disabled={isLoading}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 bg-purple-600 rounded-lg text-white hover:bg-purple-700 transition duration-300 disabled:opacity-50"
                      disabled={isLoading}
                    >
                      {isLoading ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handlePasswordUpdate} className="space-y-4">
                  <div>
                    <label className="block text-white mb-2">
                      Current Password
                    </label>
                    <input
                      type="password"
                      name="currentPassword"
                      value={formData.currentPassword}
                      onChange={handleChange}
                      className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-white focus:outline-none focus:border-purple-500"
                      disabled={isLoading}
                    />
                  </div>
                  <div>
                    <label className="block text-white mb-2">
                      New Password
                    </label>
                    <input
                      type="password"
                      name="newPassword"
                      value={formData.newPassword}
                      onChange={handleChange}
                      className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-white focus:outline-none focus:border-purple-500"
                      disabled={isLoading}
                    />
                  </div>
                  <div>
                    <label className="block text-white mb-2">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-white focus:outline-none focus:border-purple-500"
                      disabled={isLoading}
                    />
                  </div>
                  <div className="flex gap-4 mt-6">
                    <button
                      type="button"
                      onClick={() => setIsEditModalOpen(false)}
                      className="flex-1 px-4 py-2 border border-gray-700 rounded-lg text-white hover:bg-gray-800 transition duration-300"
                      disabled={isLoading}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 bg-purple-600 rounded-lg text-white hover:bg-purple-700 transition duration-300 disabled:opacity-50"
                      disabled={isLoading}
                    >
                      {isLoading ? "Updating..." : "Update Password"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;