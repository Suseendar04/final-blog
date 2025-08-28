import { Routes, Route, Navigate } from 'react-router-dom';
import BlogPage from './pages/BlogPage';
import BlogDetailPage from './pages/BlogDetailPage';
import Login from './pages/Login';
import Signup from './pages/Signup';

function App() {
  const token = localStorage.getItem("token");

  const isAuthenticated = token && token !== "undefined" && token !== "null";

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/post/:id" element={<BlogDetailPage />} />
      <Route path="/" element={isAuthenticated ? <BlogPage /> : <Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
