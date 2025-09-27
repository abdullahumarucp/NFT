import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

// Create axios instance with default config
const api = axios.create({
  baseURL: "http://localhost:4000",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const Bidding = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [nfts, setNfts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedNFT, setSelectedNFT] = useState(null);
  const [bidAmount, setBidAmount] = useState("");
  const [showBidModal, setShowBidModal] = useState(false);
  const [selectedCoin, setSelectedCoin] = useState("");
  const [userCoins, setUserCoins] = useState([]);
  const [isLoadingCoins, setIsLoadingCoins] = useState(true);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    fetchNFTs();
    // Only fetch user coins if authenticated
    if (user && Object.keys(user).length > 0) {
      fetchUserCoins();
    } else {
      setIsLoadingCoins(false);
    }
  }, [user]);

  const fetchUserCoins = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        return;
      }

      const response = await api.get("/api/v1/coins/getusercoins", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.statuscode === 200) {
        const transformedCoins = response.data.data.map((userCoin) => ({
          _id: userCoin._id,
          coinId: userCoin.coinId._id,
          currency: userCoin.coinId.currency,
          balance: userCoin.amount,
          symbol: userCoin.coinId.symbol,
          name: userCoin.coinId.name,
        }));

        setUserCoins(transformedCoins);
        if (transformedCoins.length > 0) {
          setSelectedCoin(transformedCoins[0]._id);
        }
      }
    } catch (error) {
      console.error("Failed to fetch user coins:", error);
      toast.error("Failed to fetch your coins");
    } finally {
      setIsLoadingCoins(false);
    }
  };

  const fetchNFTs = async () => {
    try {
      const response = await api.get("/api/v1/nft/all");
      if (response.data.statuscode === 200) {
        setNfts(response.data.data.slice(0, 6));
      }
    } catch (error) {
      console.error("Failed to fetch NFTs:", error);
      toast.error(error.response?.data?.message || "Failed to fetch NFTs");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBidSubmit = async (e) => {
    e.preventDefault();
    if (!user || Object.keys(user).length === 0) {
      toast.error("Please log in to place a bid");
      navigate("/login");
      return;
    }

    if (!selectedNFT || !bidAmount || !selectedCoin) {
      toast.error("Please fill in all fields");
      return;
    }

    if (selectedNFT.owner?._id === user?._id) {
      toast.error("You cannot bid on your own NFT");
      return;
    }

    const bidAmountNum = Number(bidAmount);
    if (isNaN(bidAmountNum) || bidAmountNum <= 0) {
      toast.error("Please enter a valid bid amount");
      return;
    }

    if (bidAmountNum < selectedNFT.price) {
      toast.error(
        `Bid amount must be greater than or equal to ${selectedNFT.price} ETH`
      );
      return;
    }

    const selectedUserCoin = userCoins.find(
      (coin) => coin._id === selectedCoin
    );
    if (!selectedUserCoin) {
      toast.error("Please select a valid coin");
      return;
    }

    if (selectedUserCoin.balance < bidAmountNum) {
      toast.error(
        `Insufficient balance. You have ${selectedUserCoin.balance} ${selectedUserCoin.currency}`
      );
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        toast.error("Please login to place a bid");
        navigate("/login");
        return;
      }

      const coinResponse = await api.get("/api/v1/coins/getallcoins");
      const selectedCoinData = coinResponse.data.data.find(
        (coin) => coin._id === selectedUserCoin.coinId
      );
      const latestRate =
        selectedCoinData.rate[selectedCoinData.rate.length - 1].rate;

      await api.post(
        "/api/v1/blockchain/mine",
        {
          data: {
            nftId: selectedNFT._id,
            bidder: user._id,
            transaction: "bid",
            bidAmount: bidAmountNum,
            coinId: selectedUserCoin.coinId,
            coinrate: latestRate,
          },
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const response = await api.post(
        `/api/v1/nft/bid/${selectedNFT._id}`,
        {
          coinId: selectedUserCoin.coinId,
          amount: bidAmountNum,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.statuscode === 200) {
        toast.success(response.data.message);
        setShowBidModal(false);
        setBidAmount("");
        setSelectedCoin("");
        fetchNFTs();
        fetchUserCoins();
      }
    } catch (error) {
      console.error("Bid error:", error);
      if (error.response?.data?.message?.includes("Insufficient coins")) {
        toast.error(
          "You do not have enough coins to place this bid. Please add more coins to your wallet."
        );
      } else if (
        error.response?.data?.message?.includes("User does not own this coin")
      ) {
        toast.error("You do not own this coin. Please select a coin you own.");
      } else {
        const errorMessage =
          error.response?.data?.message ||
          "Failed to place bid. Please try again.";
        toast.error(errorMessage);
      }
    }
  };

  const handleBidClick = (nft) => {
    if (!user || Object.keys(user).length === 0) {
      toast.error("Please log in to place a bid");
      navigate("/login");
      return;
    }
    if (nft.owner?._id === user?._id) {
      toast.error("You cannot bid on your own NFT");
      return;
    }
    setSelectedNFT(nft);
    setShowBidModal(true);
  };

  const handleDetailsClick = (nft) => {
    if (!user || Object.keys(user).length === 0) {
      toast.error("Please log in to view details");
      navigate("/login");
      return;
    }
    setSelectedNFT(nft);
    setShowDetailsModal(true);
  };

  return (
    <div className="bg-black py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <h2 className="text-5xl font-bold text-white">Live Auctions</h2>
          <Link
            to="/all-nfts"
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition duration-300"
          >
            View All NFTs
          </Link>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto"></div>
            <p className="text-gray-400 mt-4">Loading NFTs...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {nfts.map((nft) => (
              <div
                key={nft._id}
                className="bg-gray-900 rounded-3xl overflow-hidden border border-gray-800 hover:border-purple-500 transition duration-300"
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
                <div className="p-6">
                  <h3 className="text-xl font-bold text-white mb-2">
                    {nft.name}
                  </h3>
                  <p className="text-gray-400 mb-4 line-clamp-2">
                    {nft.description}
                  </p>
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <p className="text-gray-400">Current Price</p>
                      <p className="text-xl font-bold text-purple-500">
                        {nft.price} ETH
                      </p>
                    </div>
                    {nft.bids && nft.bids.length > 0 && (
                      <div>
                        <p className="text-gray-400">Highest Bid</p>
                        <p className="text-xl font-bold text-green-500">
                          {Math.max(...nft.bids.map((bid) => bid.price))} ETH
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleBidClick(nft)}
                      className={`bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition duration-300 ${
                        user && nft.owner?._id === user?._id
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                      }`}
                    >
                      Place Bid
                    </button>
                    <button
                      onClick={() => handleDetailsClick(nft)}
                      className="bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-lg transition duration-300"
                    >
                      Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bid Modal */}
        {showBidModal &&
          selectedNFT &&
          user &&
          Object.keys(user).length > 0 && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
              <div className="bg-gray-900 rounded-3xl p-8 max-w-md w-full border border-gray-800">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-white">Place a Bid</h2>
                  <button
                    onClick={() => {
                      setShowBidModal(false);
                      setBidAmount("");
                    }}
                    className="text-gray-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>
                <form onSubmit={handleBidSubmit} className="space-y-4">
                  <div>
                    <label className="block text-white mb-2">Select Coin</label>
                    {isLoadingCoins ? (
                      <div className="animate-pulse bg-gray-800 rounded-lg h-10"></div>
                    ) : userCoins.length === 0 ? (
                      <div className="text-red-500">
                        You don't have any coins. Please add coins to your
                        wallet first.
                      </div>
                    ) : (
                      <select
                        value={selectedCoin}
                        onChange={(e) => setSelectedCoin(e.target.value)}
                        className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-white focus:outline-none focus:border-purple-500"
                        required
                      >
                        {userCoins.map((coin) => (
                          <option key={coin._id} value={coin._id}>
                            {coin.currency} - Balance: {coin.balance}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div>
                    <label className="block text-white mb-2">Bid Amount</label>
                    <input
                      type="number"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      step="0.01"
                      min={selectedNFT.price}
                      className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-white focus:outline-none focus:border-purple-500"
                      required
                    />
                    {selectedCoin && (
                      <p className="text-gray-400 mt-1 text-sm">
                        Available balance:{" "}
                        {userCoins.find((coin) => coin._id === selectedCoin)
                          ?.balance || 0}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-4">
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 bg-purple-600 rounded-lg text-white hover:bg-purple-700 transition duration-300"
                    >
                      Place Bid
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

        {/* Details Modal */}
        {showDetailsModal &&
          selectedNFT &&
          user &&
          Object.keys(user).length > 0 && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
              <div className="relative bg-gray-900 rounded-3xl w-full max-w-4xl border border-gray-800 min-h-[200px] max-h-[90vh] overflow-y-auto">
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition-colors z-10"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>

                <div className="p-6 md:p-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                    <div className="space-y-4">
                      <div className="border border-gray-800 rounded-xl overflow-hidden bg-black/30">
                        <img
                          src={`http://localhost:4000/${selectedNFT.image}`}
                          alt={selectedNFT.name}
                          className="w-full aspect-square object-cover"
                          onError={(e) => {
                            e.target.src =
                              "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiM0QjU1NjMiLz48dGV4dCB4PSI1MCIgeT0iNTAiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNGRkZGRkYiIGZvbnQtc2l6ZT0iMjBweCI+Tm8gSW1hZ2U8L3RleHQ+PC9zdmc+";
                          }}
                        />
                      </div>
                      <div className="border border-gray-800 rounded-xl p-4 bg-black/30">
                        <h3 className="text-2xl font-bold text-white mb-2">
                          {selectedNFT.name}
                        </h3>
                        <p className="text-gray-400">
                          {selectedNFT.description}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="border border-gray-800 rounded-xl p-4 bg-black/30">
                        <p className="text-gray-400 mb-1">Current Price</p>
                        <p className="text-3xl font-bold text-purple-500">
                          {selectedNFT.price} ETH
                        </p>
                      </div>

                      <div className="border border-gray-800 rounded-xl p-4 bg-black/30">
                        <p className="text-gray-400 mb-3">Creator</p>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-purple-500">
                            <img
                              src={`http://localhost:4000/${selectedNFT.creator.profile}`}
                              alt={selectedNFT.creator.fullname}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.src =
                                  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiM0QjU1NjMiLz48dGV4dCB4PSI1MCIgeT0iNTAiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNGRkZGRkYiIGZvbnQtc2l6ZT0iNDBweCI+Q1I8L3RleHQ+PC9zdmc+";
                              }}
                            />
                          </div>
                          <div>
                            <p className="text-white font-semibold">
                              {selectedNFT.creator.fullname}
                            </p>
                            <p className="text-gray-400 text-sm">
                              {selectedNFT.creator.email}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="border border-gray-800 rounded-xl p-4 bg-black/30">
                        <p className="text-gray-400 mb-3">Owner</p>
                        {selectedNFT.owner ? (
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-green-500">
                              <img
                                src={`http://localhost:4000/${selectedNFT.owner.profile}`}
                                alt={selectedNFT.owner.fullname}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.target.src =
                                    "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiM0QjU1NjMiLz48dGV4dCB4PSI1MCIgeT0iNTAiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNGRkZGRkYiIGZvbnQtc2l6ZT0iNDBweCI+T1c8L3RleHQ+PC9zdmc+";
                                }}
                              />
                            </div>
                            <div>
                              <p className="text-white font-semibold">
                                {selectedNFT.owner.fullname}
                              </p>
                              <p className="text-gray-400 text-sm">
                                {selectedNFT.owner.email}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <p className="text-gray-400">Not owned yet</p>
                        )}
                      </div>

                      {selectedNFT.bids && selectedNFT.bids.length > 0 && (
                        <div className="border border-gray-800 rounded-xl p-4 bg-black/30">
                          <p className="text-gray-400 mb-3">Bid History</p>
                          <div className="space-y-2 max-h-[200px] overflow-y-auto">
                            {selectedNFT.bids.map((bid, index) => (
                              <div
                                key={bid._id}
                                className="flex justify-between items-center py-2 px-3 rounded-lg bg-gray-800/50 border border-gray-700"
                              >
                                <div className="flex flex-col">
                                  <span className="text-white">
                                    Bid #{selectedNFT.bids.length - index}
                                  </span>
                                  <span className="text-gray-400 text-sm">
                                    {bid.bidder.email}
                                  </span>
                                </div>
                                <span className="text-green-400 font-bold">
                                  {bid.price} $
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
      </div>
    </div>
  );
};

export default Bidding;
