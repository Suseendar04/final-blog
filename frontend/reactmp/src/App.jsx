import { Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import BlogPage from './pages/BlogPage';
import BlogDetailPage from './pages/BlogDetailPage';
import Login from './pages/Login';
import Signup from './pages/SignUp';
import ChatBot from './pages/ChatBot';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!Cookies.get("token");
  });

  useEffect(() => {
    const checkAuthStatus = () => {
      const token = Cookies.get("token");
      const newAuthState = !!token;
      if (newAuthState !== isAuthenticated) {
        setIsAuthenticated(newAuthState);
      }
    };

    checkAuthStatus();
    
    const interval = setInterval(checkAuthStatus, 100);

    return () => {
      clearInterval(interval);
    };
  }, [isAuthenticated]);

  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" replace />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/post/:id" element={<BlogDetailPage />} />
      <Route path="/" element={isAuthenticated ? <BlogPage /> : <Navigate to="/login" replace />} />
      <Route path="/chatbot" element={<ChatBot />} />
    </Routes>
  );
}

export default App;
