import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useEffect, useState } from 'react';

const BlogDetailPage = () => {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await axios.get(`http://localhost:8000/blogs/${id}`);
        setBlog(res.data);
      } catch (err) {
        console.error("Blog not found:", err);
      } finally {
        setLoading(false);
      }
    };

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

  return (
    <div className="min-h-screen bg-[url('/blog.jpg')] bg-cover bg-center">
      <div className="max-w-3xl mx-auto bg-white dark:bg-[#1a1a1a] p-8 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
        {blog.image_url && (
          <img
            src={`http://localhost:8000${blog.image_url}`}
            alt="blog"
            className="rounded-md mb-6 max-h-[400px] w-full object-cover"
          />
        )}
        <h1 className="text-4xl font-bold mb-4 text-gray-900 dark:text-white">
          {blog.title}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 italic">
          Posted on {new Date(blog.created_at).toLocaleString()}
        </p>
        <div className="text-lg leading-relaxed whitespace-pre-wrap text-gray-800 dark:text-gray-200">
          {blog.content}
        </div>
      </div>
    </div>
  );
};

export default BlogDetailPage;
