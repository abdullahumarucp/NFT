import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../Navbar/Navbar';

// Create axios instance with default config
const api = axios.create({
  baseURL: 'http://localhost:4000',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  }
});

const NFTDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [nft, setNFT] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [transferEmail, setTransferEmail] = useState('');
  const [isTransferring, setIsTransferring] = useState(false);

  useEffect(() => {
    fetchNFTDetails();
  }, [id]);

  const fetchNFTDetails = async () => {
    try {
      const response = await api.get(`/api/v1/nft/${id}`);
      if (response.data.statuscode === 200) {
        setNFT(response.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch NFT details:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch NFT details');
      navigate('/');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTransferNFT = async (e) => {
    e.preventDefault();
    if (!transferEmail) {
      toast.error('Please enter recipient email');
      return;
    }

    setIsTransferring(true);
    try {
      const token = localStorage.getItem('token');
      
      // Perform blockchain transaction
      await api.post(
        '/api/v1/blockchain/mine',
        {
          data: {
            nftId: nft._id,
            fromOwner: user._id,
            toOwner: transferEmail,
            transaction: "transfer",
            price: nft.price,
            coinId: nft.coinId,
            amount: nft.price
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      // Then perform the existing NFT transfer
      const response = await api.post(
        `/api/v1/nft/transferbyemail/${id}`,
        { email: transferEmail },
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.data.statuscode === 200) {
        toast.success(response.data.message);
        setIsTransferModalOpen(false);
        setTransferEmail('');
        fetchNFTDetails(); // Refresh NFT details
      }
    } catch (error) {
      console.error('Transfer error:', error);
      toast.error(error.response?.data?.message || 'Failed to transfer NFT');
    } finally {
      setIsTransferring(false);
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

  if (!nft) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-80px)]">
          <p className="text-white text-xl">NFT not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <div className="pt-24 px-4 pb-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* NFT Image */}
            <div className="rounded-3xl overflow-hidden border border-gray-800">
              <img
                src={`http://localhost:4000/${nft.image}`}
                alt={nft.name}
                className="w-full h-[500px] object-cover"
                onError={(e) => {
                  e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiM0QjU1NjMiLz48dGV4dCB4PSI1MCIgeT0iNTAiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNGRkZGRkYiIGZvbnQtc2l6ZT0iMjBweCI+Tm8gSW1hZ2U8L3RleHQ+PC9zdmc+';
                }}
              />
            </div>

            {/* NFT Details */}
            <div className="space-y-6">
              <div>
                <h1 className="text-4xl font-bold text-white mb-4">{nft.name}</h1>
                <p className="text-gray-400 text-lg">{nft.description}</p>
              </div>

              <div className="border border-gray-800 rounded-2xl p-6 space-y-4">
                <div>
                  <p className="text-gray-400">Price</p>
                  <p className="text-3xl font-bold text-purple-500">{nft.price} ETH</p>
                </div>

                <div>
                  <p className="text-gray-400">Creator</p>
                  <div className="flex items-center gap-2">
                    <img
                      src={`http://localhost:4000/${nft.creator.profile}`}
                      alt={nft.creator.fullname}
                      className="w-8 h-8 rounded-full object-cover"
                      onError={(e) => {
                        e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiM0QjU1NjMiLz48dGV4dCB4PSI1MCIgeT0iNTAiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNGRkZGRkYiIGZvbnQtc2l6ZT0iNDBweCI+Q1I8L3RleHQ+PC9zdmc+';
                      }}
                    />
                    <p className="text-white">{nft.creator.fullname}</p>
                  </div>
                </div>

                <div>
                  <p className="text-gray-400">Owner</p>
                  <div className="flex items-center gap-2">
                    {nft.owner ? (
                      <>
                        <img
                          src={`http://localhost:4000/${nft.owner.profile}`}
                          alt={nft.owner.fullname}
                          className="w-8 h-8 rounded-full object-cover"
                          onError={(e) => {
                            e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIGZpbGw9IiM0QjU1NjMiLz48dGV4dCB4PSI1MCIgeT0iNTAiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiNGRkZGRkYiIGZvbnQtc2l6ZT0iNDBweCI+T1c8L3RleHQ+PC9zdmc+';
                          }}
                        />
                        <p className="text-white">{nft.owner.fullname}</p>
                      </>
                    ) : (
                      <p className="text-gray-400">Not owned yet</p>
                    )}
                  </div>
                </div>

                {nft.bids && nft.bids.length > 0 && (
                  <div>
                    <p className="text-gray-400 mb-2">Bid History</p>
                    <div className="space-y-2">
                      {nft.bids.map((bid, index) => (
                        <div key={bid._id} className="flex justify-between items-center">
                          <div className="flex flex-col">
                            <span className="text-white">Bid #{index + 1}</span>
                            <span className="text-gray-400 text-sm">{bid.bidder.email}</span>
                          </div>
                          <span className="text-green-500 font-bold">{bid.price} $</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                {nft.owner && nft.owner._id === user?._id && (
                  <button
                    onClick={() => setIsTransferModalOpen(true)}
                    className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg font-semibold transition duration-300"
                  >
                    Transfer NFT
                  </button>
                )}
                <button
                  onClick={() => navigate(-1)}
                  className="flex-1 border border-gray-700 hover:bg-gray-800 text-white py-3 rounded-lg font-semibold transition duration-300"
                >
                  Go Back
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Transfer Modal */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-gray-900 rounded-3xl p-8 max-w-md w-full border border-gray-800">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-2xl font-bold text-white">Transfer NFT</h2>
              <button
                onClick={() => {
                  setIsTransferModalOpen(false);
                  setTransferEmail('');
                }}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="mb-6">
              <img
                src={`http://localhost:4000/${nft.image}`}
                alt={nft.name}
                className="w-full h-48 object-cover rounded-lg mb-4"
              />
              <h3 className="text-xl font-bold text-white mb-2">{nft.name}</h3>
              <p className="text-gray-400">{nft.description}</p>
            </div>

            <form onSubmit={handleTransferNFT} className="space-y-4">
              <div>
                <label className="block text-white mb-2">Recipient Email</label>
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
                    setTransferEmail('');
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
                  {isTransferring ? 'Transferring...' : 'Transfer NFT'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default NFTDetail; 