import { useEffect, useState } from 'react';
import axios from 'axios';
import BlogCard from '../components/BlogCard.jsx';
import CreateBlogModal from '../components/CreateBlogModal.jsx';
import Header from '../components/Header.jsx';
import { useNavigate } from "react-router-dom";
import img from "../assets/icon_image.jpg"
import img2 from "../assets/bg-11-full.jpg"
const POSTS_PER_BATCH = 5;

const BlogPage = () => {
  const [allBlogs, setAllBlogs] = useState([]);
  const [visibleBlogs, setVisibleBlogs] = useState([]);
  const [batchIndex, setBatchIndex] = useState(1);
  const [isFetching, setIsFetching] = useState(false);
  const navigate = useNavigate();

  const fetchBlogs = async (page) => {
    try {
      setIsFetching(true);
      const res = await axios.get(`http://localhost:8000/blogs?page=${page}&limit=${POSTS_PER_BATCH}`);
      const data = res.data;

      const merged = [...allBlogs, ...data].sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
      );

      setAllBlogs(merged);
      setVisibleBlogs(merged);
    } catch (err) {
      console.error("Failed to fetch blogs:", err);
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    if (batchIndex === 1) {
      fetchBlogs(1);
    } else {
      fetchBlogs(batchIndex);
    }
  }, [batchIndex]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollBottomReached =
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 200;

      if (scrollBottomReached && !isFetching) {
        setBatchIndex((prev) => prev + 1);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isFetching]);

  const handleNewPost = async () => {
    try {
      const res = await axios.get(`http://localhost:8000/blogs?page=1&limit=${POSTS_PER_BATCH}`);
      const data = res.data;

      window.scrollTo({ top: 0, behavior: 'smooth' });

      const sorted = data.sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
      );

      setAllBlogs(sorted);
      setVisibleBlogs(sorted);
      setBatchIndex(2); 
    } catch (err) {
      console.error("Failed to refresh blogs after new post:", err);
    }
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-fixed flex flex-col"
      style={{ backgroundImage: `url(${img2})` }}
    >
      {/* Header */}
      <Header />

      {/* Main layout */}
      <main className="flex flex-1 justify-center items-start gap-8 px-8 py-10">
        {/* Sidebar */}
        <aside className="w-80 bg-white bg-opacity-80 rounded-lg shadow p-6 flex flex-col items-center">
          <img src={img} alt="Profile" className="w-24 h-24 rounded-full mb-4 object-cover border-4 border-gray-200" />
          <h2 className="text-lg font-semibold mb-2 text-center">Blogger is a simple responsive blog page.</h2>
          <p className="text-gray-600 text-sm mb-4 text-center">Easily add new posts and view blogs using my app.</p>
          <div className="mb-4 w-full">
            <h3 className="font-bold text-sm mb-2">Featured Posts:</h3>
            <ul className="list-disc list-inside text-gray-700 text-sm">
              {visibleBlogs.slice(0,2).map((blog) => (
                <li key={blog.id} className="truncate">{blog.title}</li>
              ))}
            </ul>
          </div>
          <div className="flex gap-3 mt-2">
            <a href="#" className="text-gray-500 hover:text-blue-600"><svg width="20" height="20" fill="currentColor"><path d="M18 2H2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-6.5 14.5v-5h2l.5-2h-2.5V7.5c0-.6.2-1 1-1h1.5V5.1c-.3 0-1.2-.1-2.3-.1-2.3 0-3.2 1.4-3.2 3.1v1.8H6v2h2v5h2.5z"/></svg></a>
            <a href="#" className="text-gray-500 hover:text-blue-600"><svg width="20" height="20" fill="currentColor"><circle cx="10" cy="10" r="10"/><path d="M15 7.5c-.4.2-.8.3-1.2.4.4-.2.7-.6.8-1-.4.2-.9.4-1.3.5-.4-.4-1-.7-1.6-.7-1.2 0-2.1 1-2.1 2.1 0 .2 0 .4.1.6-1.7-.1-3.2-.9-4.2-2.1-.2.4-.3.8-.3 1.2 0 .7.4 1.3 1 1.6-.4 0-.7-.1-1-.3v.1c0 1 .7 1.8 1.6 2-.2 0-.4.1-.6.1-.1 0-.2 0-.3-.1.2.7.9 1.2 1.7 1.2-.7.6-1.6.9-2.5.9H4c.9.6 2 1 3.1 1 3.7 0 5.7-3.1 5.7-5.7v-.3c.4-.3.7-.6 1-1z"/></svg></a>
            <a href="#" className="text-gray-500 hover:text-blue-600"><svg width="20" height="20" fill="currentColor"><rect width="20" height="20" rx="3"/><path d="M14.7 7.3c-.4-.4-1-.4-1.4 0l-2.3 2.3-2.3-2.3c-.4-.4-1-.4-1.4 0-.4.4-.4 1 0 1.4l2.3 2.3-2.3 2.3c-.4.4-.4 1 0 1.4.4.4 1 .4 1.4 0l2.3-2.3 2.3 2.3c.4.4 1 .4 1.4 0 .4-.4.4-1 0-1.4l-2.3-2.3 2.3-2.3c.4-.4.4-1 0-1.4z"/></svg></a>
          </div>
        </aside>

        {/* Blog cards */}
        <section className="flex-1">
          <div className="mb-6 flex gap-4 items-center">
            <CreateBlogModal onNewPost={handleNewPost} />
            <span
              onClick={() => navigate("/chatbot")}
              className="cursor-pointer inline-flex items-center justify-center rounded-full bg-blue-500 hover:bg-blue-600 shadow-lg p-3 transition duration-200"
              title="Open ChatBot"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="white" className="w-7 h-7">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.77 9.77 0 01-4-.8l-4 1 1-4A8.96 8.96 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </span>
          </div>
          {visibleBlogs.length === 0 ? (
            <div className="text-center text-white text-lg drop-shadow">No posts</div>
          ) : (
            <div className="flex flex-col gap-8">
              {visibleBlogs.map((blog) => (
                <BlogCard key={blog.id} blog={blog} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default BlogPage;
