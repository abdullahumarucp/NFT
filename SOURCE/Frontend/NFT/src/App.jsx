import "./App.css";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar/Navbar";
import Home from "./components/Home/Home";
import Footer from "./components/Footer/Footer";
import NFTDetail from "./components/NFTDetail/NFTDetail";
import Register from "./components/Auth/Register";
import Login from "./components/Auth/Login";
import Profile from "./components/Profile/Profile";
import CreateNFT from "./components/CreateNFT/CreateNFT";
import AllNFTs from "./components/AllNFTs/AllNFTs";
import AllReviews from "./components/AllReviews/AllReviews";
import TransactionHistory from "./components/TransactionHistory/TransactionHistory";
import CoinPurchase from "./components/CoinPurchase/CoinPurchase";
import MyRequests from "./components/MyRequests/MyRequests";
import Market from "./components/Market/Market";
import Bidding from "./components/Bidding/Bidding";
import Cancel from "./pages/Cancel";
import Success from "./pages/Success";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user || Object.keys(user).length === 0) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

// Public Route Component (accessible only when not logged in)
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  if (user && Object.keys(user).length > 0) {
    return <Navigate to="/market" replace />;
  }

  return children;
};

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/nft/:id" element={<NFTDetail />} />
        <Route path="/all-nfts" element={<AllNFTs />} />
        <Route path="/all-reviews" element={<AllReviews />} />

        {/* Auth Routes (only accessible when not logged in) */}
        <Route
          path="/signup"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />
        <Route path="/success" element={<Success />} />
        <Route path="/cancel" element={<Cancel />} />
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        {/* Protected Routes (require authentication) */}
        <Route
          path="/market"
          element={
            <ProtectedRoute>
              <Market />
            </ProtectedRoute>
          }
        />
        <Route
          path="/auction"
          element={
            <ProtectedRoute>
              <Bidding />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create-nft"
          element={
            <ProtectedRoute>
              <CreateNFT />
            </ProtectedRoute>
          }
        />
        <Route
          path="/transactions"
          element={
            <ProtectedRoute>
              <TransactionHistory />
            </ProtectedRoute>
          }
        />
        <Route
          path="/purchase-coins"
          element={
            <ProtectedRoute>
              <CoinPurchase />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-requests"
          element={
            <ProtectedRoute>
              <MyRequests />
            </ProtectedRoute>
          }
        />

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </>
  );
}

export default App;
