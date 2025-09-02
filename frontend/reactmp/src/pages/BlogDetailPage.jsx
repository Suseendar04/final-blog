import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import CreateBlogModal from '../components/CreateBlogModal.jsx';
import { Button } from '@/components/ui/button';
import img2 from "../assets/bg-11-full.jpg";

const BlogDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showUpdateModal, setShowUpdateModal] = useState(false);

  const fetchBlog = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/blogs/${id}`);
      setBlog(response.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching blog:", err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlog();
  }, [id]);

  if (loading) {
    return <div className="text-center p-8">Loading...</div>;
  }

  if (!blog) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-[#1a1a1a]">
        <div className="bg-white dark:bg-gray-900 text-black dark:text-white p-8 rounded shadow text-center">
          <h2 className="text-xl font-bold mb-4">Blog Not Found</h2>
        </div>
      </div>
    );
  }

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this blog?")) return;
    const token = Cookies.get("token");
    try {
      await axios.patch(`http://localhost:8000/blogs/${id}/delete`, {}, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      alert("Blog deleted successfully.");
      navigate("/");
    } catch (err) {
      alert("Failed to delete blog.");
      console.error("Delete error:", err);
    }
  };

  const handleUpdate = () => {
    setShowUpdateModal(true);
  };

  const handleUpdateComplete = () => {
    setShowUpdateModal(false);
    // Refresh the blog data
    fetchBlog();
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-fixed flex flex-col"
      style={{ backgroundImage: `url(${img2})` }}
    >
      {/* Header */}
      <Header />
      
      {/* Blog Detail Content */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-3xl w-full bg-white bg-opacity-80 p-8 rounded-lg shadow-lg border border-gray-200">
          {blog.image_url && (
            <img
              src={`http://localhost:8000${blog.image_url}`}
              alt="blog"
              className="rounded-md mb-6 max-h-[400px] w-full object-cover"
            />
          )}
          <h1 className="text-4xl font-bold mb-4 text-gray-900">
            {blog.title}
          </h1>
          <p className="text-sm text-gray-500 mb-6 italic">
            Posted on {new Date(blog.created_at).toLocaleString()}
          </p>
          <div className="text-lg leading-relaxed whitespace-pre-wrap text-gray-800 mb-8">
            {blog.content}
          </div>
          <div className="flex gap-4 mt-6">
            <Button
              onClick={handleUpdate}
              variant="destructive"
              className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg flex-1 sm:flex-none"
            >
              Update Blog
            </Button>
            <Button
              onClick={handleDelete}
              variant="destructive"
              className="bg-red-600 hover:bg-red-700 text-white shadow-lg flex-1 sm:flex-none"
            >
              Delete Blog
            </Button>
          </div>
        </div>
      </div>
      
      <CreateBlogModal
        isUpdate={true}
        blogData={blog}
        onUpdate={handleUpdateComplete}
        open={showUpdateModal}
        setOpen={setShowUpdateModal}
      />
    </div>
  );
};

export default BlogDetailPage;
