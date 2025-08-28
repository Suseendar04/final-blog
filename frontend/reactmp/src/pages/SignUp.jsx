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

export default function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      await axios.post("http://localhost:8000/signup", {
        username,
        password,
      });
      alert("Signup successful! You can now log in.");
      navigate("/login");
    } catch (err) {
      console.error("Signup failed:", err);
      alert("Signup failed. Try a different username.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="bg-[url('/blog.jpg')] bg-cover bg-center min-h-screen flex items-center justify-center"
    >
      <Card className="w-full max-w-sm bg-white border border-gray-300 shadow-2xl">
        <CardHeader>
          <CardTitle>Create an account</CardTitle>
          <CardDescription>Sign up with a username and password</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignup} className="space-y-6">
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
            <Button
              type="submit"
              variant="destructive"
              className="w-full"
              disabled={loading}
            >
              {loading ? "Signing up..." : "Sign Up"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="text-sm text-center">
          Already have an account? <a href="/login" className="underline ml-1">Login</a>
        </CardFooter>
      </Card>
    </div>
  );
}
