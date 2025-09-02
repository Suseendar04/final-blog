import { useState, useEffect } from "react";
import Cookies from "js-cookie";
import axios from "axios";
import {
  Dialog, DialogTrigger, DialogContent, DialogHeader,
  DialogTitle, DialogFooter, DialogClose
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const CreateBlogModal = ({ onNewPost, isUpdate = false, blogData = null, onUpdate, open, setOpen }) => {
  const [localOpen, setLocalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const isOpen = open !== undefined ? open : localOpen;
  const handleSetOpen = setOpen || setLocalOpen;

  // Populate form when in update mode
  useEffect(() => {
    if (isUpdate && blogData) {
      setTitle(blogData.title || "");
      setContent(blogData.content || "");
      setPreviewUrl(blogData.image_url ? `http://localhost:8000${blogData.image_url}` : null);
      setImage(null); // Reset image file input
    } else {
      setTitle("");
      setContent("");
      setPreviewUrl(null);
      setImage(null);
    }
  }, [isUpdate, blogData]); 

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = Cookies.get("token");
    if (!token) {
      alert("Session expired. Please login again.");
      window.location.href = "/login";
      return;
    }
    
    const formData = new FormData();
    formData.append("title", title);
    formData.append("content", content);
    if (image) formData.append("image", image);
    
    try {
      if (isUpdate && blogData) {
        // Update existing blog
        await axios.put(`http://localhost:8000/blogs/${blogData.id}`, {
          title: title,
          content: content
        }, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        });
        handleSetOpen(false);
        if (onUpdate) onUpdate();
      } else {
        
        await axios.post("http://localhost:8000/blogs", formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          },
        });
        setTitle("");
        setContent("");
        setImage(null);
        setPreviewUrl(null);
        handleSetOpen(false);
        onNewPost();
      }
    } catch (err) {
      if (err.response && err.response.status === 401) {
        alert("Session expired. Please login again.");
        Cookies.remove("token");
        window.location.href = "/login";
      } else {
        alert(isUpdate ? "Failed to update blog." : "Failed to post blog.");
      }
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImage(file);
    if (file) {
      setPreviewUrl(URL.createObjectURL(file)); 
    } else {
      setPreviewUrl(null);
    }
  };
  return (
    <Dialog open={isOpen} onOpenChange={handleSetOpen}>
      {!isUpdate && (
        <DialogTrigger asChild>
          <Button variant="destructive" className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg">
            Post Blog
          </Button>
        </DialogTrigger>
      )}

      <DialogContent className="sm:max-w-[500px] bg-white dark:bg-[#1a1a1a] shadow-2xl border border-gray-300 dark:border-gray-700 rounded-lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          <DialogHeader className="pb-4">
            <DialogTitle className="text-xl font-semibold text-gray-900 dark:text-white">
              {isUpdate ? "Update Blog Post" : "Create a Blog Post"}
            </DialogTitle>
          </DialogHeader>

          <div className="grid gap-6 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Title
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="content" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Content
              </Label>
              <textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                rows={6}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none dark:bg-gray-800 dark:text-white dark:border-gray-600"
                placeholder="Write your blog content here..."
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="image" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Image (optional)
              </Label>
              <Input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              />
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="preview"
                  className="mt-3 rounded-md max-h-48 w-full object-cover border border-gray-200 shadow-sm"
                />
              )}
            </div>
          </div>

          <DialogFooter className="flex gap-3 pt-4">
            <DialogClose asChild>
              <Button type="button" variant="outline" className="flex-1 border-gray-300 hover:bg-gray-50">
                Cancel
              </Button>
            </DialogClose>
            <Button 
              type="submit" 
              variant="destructive" 
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
            >
              {isUpdate ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateBlogModal;

