import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Header from "../components/Header.jsx";
import {
  Dialog, DialogTrigger, DialogContent, DialogHeader,
  DialogTitle, DialogFooter, DialogClose
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import img2 from "../assets/bg-11-full.jpg";

export default function ChatBot() {
  const [open, setOpen] = useState(true);
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat, isLoading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim() || isLoading) return;
    
    const userMessage = message;
    setMessage("");
    setChat(prev => [...prev, { sender: "user", text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await axios.post("http://localhost:8000/chatbot/query", {
        query: userMessage
      });
      
      setChat(prev => [...prev, { sender: "bot", text: response.data.response }]);
    } catch (error) {
      console.error("Chatbot error:", error);
      setChat(prev => [...prev, { 
        sender: "bot", 
        text: "Sorry, I couldn't process your request. Please try again." 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-cover bg-center bg-fixed flex flex-col"
      style={{ backgroundImage: `url(${img2})` }}
    >
      {/* Header */}
      <Header />
      
      <div className="flex-1 flex items-center justify-center p-4">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="sm:max-w-[700px] h-[85vh] bg-white dark:bg-gray-900 shadow-2xl border-0 rounded-2xl flex flex-col overflow-hidden">
            <DialogHeader className="px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
              <DialogTitle className="text-xl font-bold flex items-center gap-3">
                <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <span className="text-sm font-bold">AI</span>
                </div>
                Blog Assistant
                <div className="ml-auto flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm font-normal opacity-90">Online</span>
                </div>
              </DialogTitle>
            </DialogHeader>
            
            {/* Chat Messages Container */}
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="flex-1 overflow-y-auto px-6 py-4 bg-gray-50 dark:bg-gray-800">
                {chat.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-4 shadow-lg">
                      <span className="text-white text-xl font-bold">AI</span>
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
                      Welcome to your Blog Assistant! 👋
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 mb-6 max-w-md">
                      I can help you manage and explore your blog content. Here are some things you can try:
                    </p>
                    <div className="flex flex-col gap-2 items-start text-left max-w-md mx-auto">
                      <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium">
                        <span>📝</span>
                        <span>Summarize my latest blog</span>
                      </div>
                      <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 font-medium">
                        <span>💡</span>
                        <span>Give me ideas for a sports blog</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {chat.map((msg, idx) => (
                      <div key={idx} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[75%] ${
                          msg.sender === "user" 
                            ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-2xl rounded-bl-2xl rounded-br-md" 
                            : "bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-t-2xl rounded-br-2xl rounded-bl-md border border-gray-200 dark:border-gray-600"
                        } px-4 py-3 shadow-md`}>
                          {msg.sender === "bot" && (
                            <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-200 dark:border-gray-600">
                              <div className="w-5 h-5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                <span className="text-white text-xs font-bold">AI</span>
                              </div>
                              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Blog Assistant</span>
                            </div>
                          )}
                          <div className="text-sm leading-relaxed whitespace-pre-wrap">
                            {msg.text}
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {isLoading && (
                      <div className="flex justify-start">
                        <div className="bg-white dark:bg-gray-700 rounded-t-2xl rounded-br-2xl rounded-bl-md border border-gray-200 dark:border-gray-600 px-4 py-3 shadow-md max-w-[75%]">
                          <div className="flex items-center gap-2 mb-2 pb-2 border-b border-gray-200 dark:border-gray-600">
                            <div className="w-5 h-5 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                              <span className="text-white text-xs font-bold">AI</span>
                            </div>
                            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Blog Assistant</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="flex space-x-1">
                              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            </div>
                            <span className="text-sm text-gray-500 dark:text-gray-400">Thinking...</span>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div ref={chatEndRef} />
                  </div>
                )}
              </div>
              
              {/*Input*/}
              <div className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 px-6 py-4">
                <form onSubmit={handleSend} className="flex gap-3 items-end">
                  <div className="flex-1">
                    <Input
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Ask about your blogs, request summaries, or get content ideas..."
                      className="border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring-blue-500 rounded-xl px-4 py-3 text-sm resize-none bg-gray-50 dark:bg-gray-800"
                      disabled={isLoading}
                    />
                  </div>
                  <Button 
                    type="submit" 
                    disabled={!message.trim() || isLoading}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl px-6 py-3 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium"
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-sm">Sending</span>
                      </div>
                    ) : (
                      <span className="text-sm">Send</span>
                    )}
                  </Button>
                </form>
              </div>
            </div>

            <DialogFooter className="px-6 py-3 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
              <Button
                variant="outline"
                className="border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl"
                onClick={() => { setOpen(false); navigate("/"); }}
              >
                Close Chat
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}