import { useEffect, useState } from 'react';
import axios from 'axios';
import BlogCard from '../components/BlogCard.jsx';
import CreateBlogModal from '../components/CreateBlogModal.jsx';

const POSTS_PER_BATCH = 5;

const BlogPage = () => {
  const [allBlogs, setAllBlogs] = useState([]);
  const [visibleBlogs, setVisibleBlogs] = useState([]);
  const [batchIndex, setBatchIndex] = useState(1);
  const [isFetching, setIsFetching] = useState(false);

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
    if (batchIndex === 1) return; 
    fetchBlogs(batchIndex);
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
    <div className="min-h-screen bg-[url('/blog.jpg')] bg-cover bg-center">
      <div className="bg-white py-8 px-4 max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-center">All Blog Posts</h1>

        <div className="mb-6 text-center">
          <CreateBlogModal onNewPost={handleNewPost} />
        </div>

        {visibleBlogs.length === 0 ? (
          <div className="text-center text-gray-500">No posts</div>
        ) : (
          <div className="grid gap-6">
            {visibleBlogs.map((blog) => (
              <BlogCard key={blog.id} blog={blog} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogPage;
