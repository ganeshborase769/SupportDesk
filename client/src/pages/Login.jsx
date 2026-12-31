
import { useState } from "react";
import axios from "axios";
import {
  Headset,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Zap,
  MessageSquare,
} from "lucide-react";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/auth/login`,
        { email, password }
      );

      const { token, user } = response.data;

      localStorage.setItem("supportdesk_token", token);
      localStorage.setItem("supportdesk_user", JSON.stringify(user));

      onLogin(user);
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">

      <section className="relative hidden flex-col justify-between overflow-hidden bg-[#123B5D] p-12 text-white lg:flex">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border-[50px] border-white/5" />
        <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-[#087A45]/30 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#087A45]">
            <Headset size={27} />
          </div>
          <span className="text-2xl font-bold">SupportDesk</span>
        </div>

        <div className="relative z-10 max-w-lg">
          <p className="mb-5 text-sm font-semibold uppercase tracking-[3px] text-[#F5B82E]">
            Customer Support Platform
          </p>
          <h1 className="text-5xl font-bold leading-tight">
            Support your customers. Build lasting relationships.
          </h1>
          <p className="mt-6 text-lg leading-8 text-slate-300">
            Manage tickets, empower your team, and deliver better customer experiences from one workspace.
          </p>

          <div className="mt-10 space-y-5">
            <div className="flex items-center gap-4">
              <ShieldCheck className="text-[#F5B82E]" />
              <span className="text-sm text-slate-200">Secure role-based access</span>
            </div>
            <div className="flex items-center gap-4">
              <Zap className="text-[#F5B82E]" />
              <span className="text-sm text-slate-200">Real-time ticket updates</span>
            </div>
            <div className="flex items-center gap-4">
              <MessageSquare className="text-[#F5B82E]" />
              <span className="text-sm text-slate-200">Centralized conversations</span>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          © 2026 SupportDesk. All rights reserved.
        </p>
      </section>

      <section className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">

          <div className="mb-10 lg:hidden">
            <div className="flex items-center gap-3 text-[#123B5D]">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#087A45] text-white">
                <Headset size={25} />
              </div>
              <span className="text-2xl font-bold">SupportDesk</span>
            </div>
          </div>

          <p className="text-sm font-semibold uppercase tracking-widest text-[#087A45]">
            Welcome Back
          </p>
          <h2 className="mt-3 text-3xl font-bold text-[#123B5D]">
            Sign in to your account
          </h2>
          <p className="mt-3 text-sm text-slate-500">
            Enter your credentials to access your workspace.
          </p>

          <form onSubmit={handleLogin} className="mt-9 space-y-6">

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email Address
              </label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3.5 focus-within:border-[#087A45]">
                <Mail size={19} className="text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password
              </label>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3.5 focus-within:border-[#087A45]">
                <Lock size={19} className="text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-transparent text-sm outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400 hover:text-[#123B5D]"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#087A45] py-4 text-sm font-bold text-white shadow-lg shadow-green-900/15 transition hover:bg-[#06683B] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>

          </form>

          <p className="mt-8 text-center text-xs text-slate-400">
            Secure access powered by SupportDesk
          </p>
        </div>
      </section>
    </div>
  );
}

export default Login;
