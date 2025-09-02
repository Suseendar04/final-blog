import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";

const Header = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Check authentication status on component mount and when cookies change
  useEffect(() => {
    const checkAuthStatus = () => {
      const token = Cookies.get("token");
      setIsLoggedIn(token !== undefined && token !== null);
    };

    // Check initially
    checkAuthStatus();
    
    // Check periodically for cookie changes
    const interval = setInterval(checkAuthStatus, 1000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  const handleHomeClick = () => {
    navigate("/");
  };

  const handleLogout = async () => {
    try {
      const token = Cookies.get("token");
      
      if (token) {
        // Call logout endpoint
        await axios.post("http://localhost:8000/logout", {}, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }
      
      // Clear token from cookies
      Cookies.remove("token");
      
      // Update state immediately
      setIsLoggedIn(false);
      
      // Redirect to login page
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
      // Even if API call fails, still clear token and redirect
      Cookies.remove("token");
      setIsLoggedIn(false);
      navigate("/login");
    }
  };

  return (
    <header className="w-full bg-white bg-opacity-80 shadow flex items-center justify-between px-8 py-4">
      <h1 className="text-2xl font-bold tracking-wide">Blogger</h1>
      <nav className="space-x-8 flex items-center">
        <button 
          onClick={handleHomeClick}
          className="text-gray-700 hover:text-blue-600 font-medium cursor-pointer"
        >
          Home
        </button>
        {isLoggedIn && (
          <button 
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md font-medium transition-colors"
          >
            Logout
          </button>
        )}
      </nav>
    </header>
  );
};

export default Header;
