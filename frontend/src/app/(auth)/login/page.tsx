"use client";

import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const { data } = await api.post('/auth/login', { username, password });
      login(data.token, data.user);
    } catch (err: any) {
      setError(err.response?.data?.msg || "Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-dashboard absolute inset-0 z-50">
      
      <div className="w-full max-w-[900px] h-[500px] flex rounded-2xl overflow-hidden shadow-2xl border border-border">
        
        {/* Left Side - Hero / Brand */}
        <div className="w-1/2 bg-card relative hidden md:flex flex-col items-center justify-center p-12 text-center">
          {/* Decorative background overlay */}
          <div className="absolute inset-0 bg-primary/10 backdrop-blur-[2px]"></div>
          
          <div className="relative z-10">
            <div className="w-16 h-16 mx-auto rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center font-bold text-white text-3xl mb-6 shadow-lg shadow-primary/20">
              D
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Dashtreme Admin</h2>
            <p className="text-gray-300">
              Access your Sales Analytics CRM Dashboard.
            </p>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full md:w-1/2 bg-[#1f163b] p-8 sm:p-12 flex flex-col justify-center relative">
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-white mb-2">Welcome Back</h3>
            <p className="text-sm text-gray-400">Please log in to your account</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-sm">
                {error}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5" htmlFor="username">
                Username
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 bg-black/20 border border-border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                placeholder="Enter admin username"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-4 pr-10 py-2.5 bg-black/20 border border-border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-border bg-black/20 text-primary focus:ring-primary focus:ring-offset-0" />
                <span className="text-sm text-gray-400 select-none">Remember me</span>
              </label>
              <a href="#" className="text-sm text-primary hover:text-primary/80 transition-colors">
                Forgot Password?
              </a>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white font-medium rounded-lg shadow-lg shadow-primary/20 transition-opacity mt-4 flex items-center justify-center disabled:opacity-70"
            >
              {isLoading ? <Loader2 size={20} className="animate-spin" /> : "Sign In"}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
