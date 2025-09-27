import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-hot-toast";
import axios from "axios";
import Navbar from "../components/Navbar/Navbar"; // Adjust path
import { useAuth } from "../context/AuthContext"; // Adjust path

const api = axios.create({
  baseURL: "http://localhost:4000/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const Success = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(true);
  const [purchaseDetails, setPurchaseDetails] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const verifyPayment = async () => {
      const sessionId = new URLSearchParams(location.search).get("session_id");
      if (!sessionId) {
        toast.error("Invalid session ID");
        setIsLoading(false);
        return;
      }

      if (!user?._id) {
        toast.error("Please log in to view purchase details");
        navigate("/login");
        return;
      }

      console.log("Sending verify-session request:", {
        sessionId,
        userId: user._id,
        token: token ? "Bearer <token>" : "No token",
      });

      try {
        const response = await api.post(
          "/coin-purchase/verify-session",
          { sessionId },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log("Verify session response:", response.data);
        if (response.data.statuscode === 200) {
          setPurchaseDetails(response.data.data);
          toast.success("Payment verified successfully!");
        }
      } catch (error) {
        console.error("Verify session error:", {
          message: error.message,
          status: error.response?.status,
          data: error.response?.data,
          headers: error.response?.headers,
          config: error.config,
        });
        toast.error(
          error.response?.data?.message ||
            "Failed to verify payment. Please try again or contact support."
        );
      } finally {
        setIsLoading(false);
      }
    };

    verifyPayment();
  }, [location, navigate, user, token]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-80px)]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <div className="pt-24 px-4 pb-12">
        <div className="max-w-6xl mx-auto">
          <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
            <h1 className="text-4xl font-bold text-white mb-6">
              Payment Successful!
            </h1>
            {purchaseDetails ? (
              <div className="space-y-4">
                <p className="text-gray-400 text-lg">
                  Thank you for your purchase! Your transaction has been
                  successfully completed.
                </p>
                <div className="bg-gray-800 p-6 rounded-lg">
                  <h2 className="text-2xl font-bold text-white mb-4">
                    Transaction Details
                  </h2>
                  <p className="text-gray-400">
                    <span className="font-semibold text-white">Coin:</span>{" "}
                    {purchaseDetails?.coinId?.name || "N/A"}
                  </p>
                  <p className="text-gray-400">
                    <span className="font-semibold text-white">Amount:</span>{" "}
                    {purchaseDetails.amount}{" "}
                    {purchaseDetails?.coinId?.currency || "N/A"}
                  </p>
                  <p className="text-gray-400">
                    <span className="font-semibold text-white">
                      Total Paid:
                    </span>{" "}
                    ${(purchaseDetails?.amountToSend || 0).toFixed(2)} USD
                  </p>
                  <p className="text-gray-400">
                    <span className="font-semibold text-white">Status:</span>{" "}
                    {purchaseDetails.status}
                  </p>
                  <p className="text-gray-400">
                    <span className="font-semibold text-white">
                      Transaction ID:
                    </span>{" "}
                    {purchaseDetails.stripeSessionId}
                  </p>
                </div>
                <div className="flex gap-4 mt-6">
                  <button
                    onClick={() => navigate("/")}
                    className="bg-purple-600 hover:bg-purple-700 text-white py-3 px-6 rounded-lg font-semibold transition duration-300"
                  >
                    Back to Home
                  </button>
                  <button
                    onClick={() => navigate("/transaction-history")}
                    className="bg-gray-700 hover:bg-gray-600 text-white py-3 px-6 rounded-lg font-semibold transition duration-300"
                  >
                    View Transaction History
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-gray-400 text-lg">
                Unable to load purchase details. Please contact support.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Success;
