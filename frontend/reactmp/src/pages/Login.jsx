import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  Card, CardHeader, CardTitle, CardDescription,
  CardContent, CardFooter
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import Cookies from "js-cookie";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:8000/login", {
        username,
        password,
      });

      console.log("Login response:", res.data);

      if (res.data.access_token) {
        // Store token in cookies
        Cookies.set("token", res.data.access_token, { expires: 1 });
        
        console.log("Login successful, token stored");
        
        // Small delay to ensure cookie is set, then navigate
        setTimeout(() => {
          navigate("/");
        }, 100);
      } else {
        alert("Login failed. No token received.");
      }
    } catch (err) {
      console.error("Login failed:", err);
      alert("Invalid credentials. Please try again.");
    }
  };

  return (
    <div
      className="bg-[url('/blog.jpg')] bg-cover bg-center min-h-screen flex flex-col"
    >
      <div className="w-full text-center mt-12 mb-6">
        <span className="text-white font-bold text-5xl drop-shadow-lg">BLOGGER</span>
      </div>
  <div className="flex-1 flex items-center justify-center mt-4">
        <Card className="w-full max-w-sm bg-white border border-gray-300 shadow-2xl">
        <CardHeader>
          <CardTitle>Welcome back</CardTitle>
          <CardDescription>Login to access your blog dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="grid gap-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" variant="destructive" className="w-full">
              Login
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button variant="destructive" onClick={() => navigate("/signup")}>
            Sign Up
          </Button>
        </CardFooter>
        </Card>
      </div>
    </div>
  );
}
