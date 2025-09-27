import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-hot-toast";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully");
      navigate("/");
    } catch (error) {
      toast.error("Error logging out");
    }
    setIsMobileMenuOpen(false);
    setIsDropdownOpen(false);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
    setIsDropdownOpen(false); // Close dropdown when toggling mobile menu
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleNavClick = (e, path, sectionId) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    setIsDropdownOpen(false);

    // Protected routes
    const protectedRoutes = [
      "/market",
      "/auction",
      "/profile",
      "/create-nft",
      "/transactions",
      "/purchase-coins",
      "/my-requests",
    ];
    if (
      protectedRoutes.includes(path) &&
      (!user || Object.keys(user).length === 0)
    ) {
      toast.error("Please log in to access this page");
      navigate("/login", { state: { from: location } });
      return;
    }

    // If on Home page and navigating to a section, scroll to it
    if (location.pathname === "/" && sectionId) {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }

    // Otherwise, navigate to the route
    navigate(path);
  };

  return (
    <nav className="bg-black/80 backdrop-blur-sm fixed w-full z-20 top-0 left-0 border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="text-white text-xl font-bold">
              TokenTrade Hub
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-4">
            <a
              href="/market"
              onClick={(e) => handleNavClick(e, "/market", "market")}
              className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors duration-300"
            >
              Market
            </a>
            <a
              href="/auction"
              onClick={(e) => handleNavClick(e, "/auction", "auction")}
              className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors duration-300"
            >
              Auction
            </a>
            <a
              href="/about"
              onClick={(e) => handleNavClick(e, "/about", "about")}
              className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors duration-300"
            >
              About
            </a>
            <a
              href="/team"
              onClick={(e) => handleNavClick(e, "/team", "team")}
              className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors duration-300"
            >
              Team
            </a>
            <a
              href="/contact"
              onClick={(e) => handleNavClick(e, "/contact", "contact")}
              className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors duration-300"
            >
              Contact
            </a>

            {user && Object.keys(user).length > 0 ? (
              <div className="relative">
                <button
                  onClick={toggleDropdown}
                  className="text-white text-sm font-medium px-3 py-2 rounded-md hover:bg-gray-700 transition-colors duration-300 flex items-center"
                >
                  {user.name || user.email}
                  <svg
                    className="w-4 h-4 ml-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>
                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-black/90 border border-gray-800 rounded-md shadow-lg z-20">
                    <a
                      href="/profile"
                      onClick={(e) => handleNavClick(e, "/profile")}
                      className="block px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-700 transition-colors duration-300"
                    >
                      Profile
                    </a>
                    <a
                      href="/create-nft"
                      onClick={(e) => handleNavClick(e, "/create-nft")}
                      className="block px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-700 transition-colors duration-300"
                    >
                      Create NFT
                    </a>
                    <a
                      href="/my-requests"
                      onClick={(e) => handleNavClick(e, "/my-requests")}
                      className="block px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-700 transition-colors duration-300"
                    >
                      My Requests
                    </a>
                    <a
                      href="/purchase-coins"
                      onClick={(e) => handleNavClick(e, "/purchase-coins")}
                      className="block px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-700 transition-colors duration-300"
                    >
                      Coin Purchase
                    </a>
                    <a
                      href="/transactions"
                      onClick={(e) => handleNavClick(e, "/transactions")}
                      className="block px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-700 transition-colors duration-300"
                    >
                      Transactions
                    </a>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left block px-4 py-2 text-sm text-gray-300 hover:text-white hover:bg-gray-700 transition-colors duration-300"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="bg-transparent border border-purple-600 hover:bg-purple-600/20 text-white px-4 py-2 rounded-md text-sm font-medium transition-all duration-300"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-all duration-300"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={toggleMobileMenu}
              className="text-gray-300 hover:text-white focus:outline-none"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                {isMobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-black/90 border-t border-gray-800">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <a
              href="/market"
              onClick={(e) => handleNavClick(e, "/market", "market")}
              className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium transition-colors duration-300"
            >
              Market
            </a>
            <a
              href="/auction"
              onClick={(e) => handleNavClick(e, "/auction", "auction")}
              className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium transition-colors duration-300"
            >
              Auction
            </a>
            <a
              href="/about"
              onClick={(e) => handleNavClick(e, "/about", "about")}
              className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium transition-colors duration-300"
            >
              About
            </a>
            <a
              href="/team"
              onClick={(e) => handleNavClick(e, "/team", "team")}
              className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium transition-colors duration-300"
            >
              Team
            </a>
            <a
              href="/contact"
              onClick={(e) => handleNavClick(e, "/contact", "contact")}
              className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium transition-colors duration-300"
            >
              Contact
            </a>

            {user && Object.keys(user).length > 0 ? (
              <div className="space-y-1">
                <button
                  onClick={toggleDropdown}
                  className="w-full text-left text-white px-3 py-2 rounded-md text-base font-medium hover:bg-gray-700 transition-colors duration-300 flex items-center"
                >
                  {user.name || user.email}
                  <svg
                    className="w-4 h-4 ml-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>
                {isDropdownOpen && (
                  <div className="pl-4 space-y-1">
                    <a
                      href="/profile"
                      onClick={(e) => handleNavClick(e, "/profile")}
                      className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium transition-colors duration-300"
                    >
                      Profile
                    </a>
                    <a
                      href="/create-nft"
                      onClick={(e) => handleNavClick(e, "/create-nft")}
                      className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium transition-colors duration-300"
                    >
                      Create NFT
                    </a>
                    <a
                      href="/my-requests"
                      onClick={(e) => handleNavClick(e, "/my-requests")}
                      className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium transition-colors duration-300"
                    >
                      My Requests
                    </a>
                    <a
                      href="/purchase-coins"
                      onClick={(e) => handleNavClick(e, "/purchase-coins")}
                      className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium transition-colors duration-300"
                    >
                      Coin Purchase
                    </a>
                    <a
                      href="/transactions"
                      onClick={(e) => handleNavClick(e, "/transactions")}
                      className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium transition-colors duration-300"
                    >
                      Transactions
                    </a>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium transition-colors duration-300"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-1">
                <Link
                  to="/login"
                  className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium transition-colors duration-300"
                  onClick={toggleMobileMenu}
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium transition-colors duration-300"
                  onClick={toggleMobileMenu}
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
