import React, { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import bgImage from "../../assets/image.png";
import Bidding from "../Bidding/Bidding";
import About from "../About/About";
import Team from "../Team/Team";
import Reviews from "../Reviews/Reviews";
import Contact from "../Contact/Contact";
import Market from "../Market/Market";
import Navbar from "../Navbar/Navbar";

// Create axios instance with default config
const api = axios.create({
  baseURL: "http://localhost:4000",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Animation variants for hero section
const heroVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } },
};

// Animation variants for modal
const modalVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.4, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    scale: 0.8,
    transition: { duration: 0.3, ease: "easeIn" },
  },
};

const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isCreateNFTModalOpen, setIsCreateNFTModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [nftFormData, setNFTFormData] = useState({
    name: "",
    description: "",
    price: "",
    image: null,
  });
  const [previewImage, setPreviewImage] = useState(null);

  // Handle hash-based navigation on page load
  React.useEffect(() => {
    if (location.hash) {
      const sectionId = location.hash.replace("#", "");
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [location.hash]);

  const handleNFTFormChange = (e) => {
    if (!user || Object.keys(user).length === 0) {
      toast.error("Please log in to create an NFT");
      navigate("/login", { state: { from: location } });
      return;
    }
    const { name, value, files } = e.target;
    if (name === "image") {
      setNFTFormData((prev) => ({
        ...prev,
        image: files[0],
      }));
      setPreviewImage(URL.createObjectURL(files[0]));
    } else {
      setNFTFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleCreateNFT = async (e) => {
    e.preventDefault();
    if (!user || Object.keys(user).length === 0) {
      toast.error("Please log in to create an NFT");
      navigate("/login", { state: { from: location } });
      return;
    }
    setIsLoading(true);

    try {
      const token = localStorage.getItem("token");
      const formDataToSend = new FormData();
      formDataToSend.append("name", nftFormData.name);
      formDataToSend.append("description", nftFormData.description);
      formDataToSend.append("price", nftFormData.price);
      formDataToSend.append("image", nftFormData.image);

      const response = await api.post("/api/v1/nft/create", formDataToSend, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.statuscode === 201) {
        toast.success(response.data.message);
        setIsCreateNFTModalOpen(false);
        setNFTFormData({
          name: "",
          description: "",
          price: "",
          image: null,
        });
        setPreviewImage(null);
      }
    } catch (error) {
      console.error("NFT creation error:", error);
      if (error.response?.status === 401) {
        navigate("/login", { state: { from: location } });
      }
      toast.error(error.response?.data?.message || "Failed to create NFT");
    } finally {
      setIsLoading(false);
    }
  };

  const handleNavClick = (e) => {
    e.preventDefault();
    if (!user || Object.keys(user).length === 0) {
      toast.error("Please log in to explore the market");
      navigate("/login", { state: { from: location } });
    } else {
      navigate("/market");
    }
  };

  return (
    <div className="relative bg-black" id="home">
      <Navbar />

      {/* Hero Section */}
      <motion.div
        className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
        initial="hidden"
        animate="visible"
        variants={heroVariants}
      >
        {/* Background Image with Gradient Overlay */}
        <div className="absolute inset-0">
          <img
            src={bgImage}
            alt="NFT Background"
            className="w-full h-full object-cover opacity-30 transition-opacity duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-black/80"></div>
        </div>

        {/* Overlay Content */}
        <div className="relative z-10 text-white text-center px-4 sm:px-6 lg:px-8">
          <motion.h1
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
          >
            Discover, Collect, & Trade Extraordinary NFTs
          </motion.h1>
          <motion.p
            className="text-lg sm:text-xl lg:text-2xl mb-8 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
          >
            TokenTrade Hub is the leading platform for discovering, collecting,
            and trading unique digital assets with unparalleled security and
            transparency.
          </motion.p>

          {/* Buttons */}
          <motion.div
            className="flex justify-center space-x-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
          >
            <button
              onClick={() => setIsCreateNFTModalOpen(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-full text-lg font-semibold transition-all duration-300 transform hover:scale-105"
            >
              Upload NFT
            </button>
            <button
              onClick={handleNavClick}
              className="bg-transparent border border-purple-600 hover:bg-purple-600/20 text-white px-6 py-3 rounded-full text-lg font-semibold transition-all duration-300 transform hover:scale-105"
            >
              Explore Market
            </button>
          </motion.div>
        </div>
      </motion.div>

      {/* About Section */}
      <div id="about">
        <About />
      </div>

      {/* Market Section */}
      <div id="market">
        <Market />
      </div>

      {/* Auction Section */}
      <div id="auction">
        <Bidding />
      </div>

      {/* Team Section */}
      <div id="team">
        <Team />
      </div>

      {/* Reviews Section */}
      <Reviews />

      {/* Contact Section */}
      <div id="contact">
        <Contact />
      </div>

      {/* Create NFT Modal */}
      {isCreateNFTModalOpen && (
        <motion.div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4"
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={modalVariants}
        >
          <motion.div
            className="bg-gray-900 rounded-2xl p-6 max-w-md w-full border border-gray-700 shadow-2xl"
            variants={modalVariants}
          >
            <h2 className="text-2xl font-bold text-white mb-4">
              Upload New NFT
            </h2>
            <form onSubmit={handleCreateNFT} className="space-y-4">
              <div>
                <label className="block text-white mb-1 text-sm font-medium">
                  Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={nftFormData.name}
                  onChange={handleNFTFormChange}
                  className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-600 text-white focus:outline-none focus:border-purple-500 transition-all duration-300 text-sm"
                  required
                  disabled={isLoading}
                />
              </div>
              <div>
                <label className="block text-white mb-1 text-sm font-medium">
                  Description
                </label>
                <textarea
                  name="description"
                  value={nftFormData.description}
                  onChange={handleNFTFormChange}
                  className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-600 text-white focus:outline-none focus:border-purple-500 transition-all duration-300 min-h-[80px] text-sm"
                  required
                  disabled={isLoading}
                />
              </div>
              <div>
                <label className="block text-white mb-1 text-sm font-medium">
                  Price (ETH)
                </label>
                <input
                  type="number"
                  name="price"
                  value={nftFormData.price}
                  onChange={handleNFTFormChange}
                  step="0.01"
                  min="0"
                  className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-600 text-white focus:outline-none focus:border-purple-500 transition-all duration-300 text-sm"
                  required
                  disabled={isLoading}
                />
              </div>
              <div>
                <label className="block text-white mb-1 text-sm font-medium">
                  Image
                </label>
                <input
                  type="file"
                  name="image"
                  onChange={handleNFTFormChange}
                  accept="image/*"
                  className="w-full px-4 py-2 bg-gray-800 rounded-lg border border-gray-600 text-white focus:outline-none focus:border-purple-500 transition-all duration-300 text-sm"
                  required
                  disabled={isLoading}
                />
                {previewImage && (
                  <motion.div
                    className="mt-3"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <img
                      src={previewImage}
                      alt="Preview"
                      className="w-full h-32 object-cover rounded-lg shadow-md"
                    />
                  </motion.div>
                )}
              </div>
              <div className="flex gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateNFTModalOpen(false);
                    setPreviewImage(null);
                    setNFTFormData({
                      name: "",
                      description: "",
                      price: "",
                      image: null,
                    });
                  }}
                  className="flex-1 px-4 py-2 border border-gray-600 rounded-lg text-white hover:bg-gray-700 transition-all duration-300 transform hover:scale-105 text-sm"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-purple-600 rounded-lg text-white hover:bg-purple-700 disabled:opacity-50 transition-all duration-300 transform hover:scale-105 text-sm"
                  disabled={isLoading}
                >
                  {isLoading ? "Creating..." : "Create NFT"}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default Home;
