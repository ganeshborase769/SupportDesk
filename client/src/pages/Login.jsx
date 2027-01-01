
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
  User,
  Sparkles,
  Ticket,
  CheckCircle2,
  Zap,
} from "lucide-react";

function Login({ onLogin }) {
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

  const switchMode = (value) => {
    setIsSignup(value);
    setError("");
    setPassword("");
    setShowPassword(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = isSignup ? "/auth/register" : "/auth/login";
      const payload = isSignup
        ? { name, email, password }
        : { email, password };

      const response = await axios.post(`${API_URL}${endpoint}`, payload);
      const { token, user } = response.data;

      localStorage.setItem("supportdesk_token", token);
      localStorage.setItem("supportdesk_user", JSON.stringify(user));

      onLogin(user);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#081B32] px-4 py-4 sm:px-6">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[450px] w-[450px] rounded-full bg-emerald-500/20 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[450px] w-[450px] rounded-full bg-blue-500/20 blur-[110px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[650px] w-[650px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.035]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.035]" />

      {/* Main content */}
      <div className="relative z-10 flex w-full max-w-[460px] flex-col items-center">

        {/* Brand */}
        <div className="mb-5 flex items-center gap-3 sm:mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-[#087A45] text-white shadow-xl shadow-emerald-950/40">
            <Headset size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              SupportDesk
            </h1>
            <p className="text-[9px] font-semibold uppercase tracking-[3px] text-emerald-300">
              Customer Support Platform
            </p>
          </div>
        </div>

        {/* Card */}
        <div className="w-full rounded-[26px] border border-white/50 bg-white p-6 shadow-[0_30px_100px_rgba(0,0,0,0.35)] sm:rounded-[30px] sm:p-9">

          {/* Heading */}
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#087A45]">
              {isSignup ? <Sparkles size={21} /> : <Lock size={20} />}
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight text-[#123B5D] sm:text-[28px]">
              {isSignup ? "Create your account" : "Welcome back!"}
            </h2>

            <p className="mt-2 text-xs text-slate-500 sm:text-sm">
              {isSignup
                ? "Join SupportDesk and get started today."
                : "Enter your details to access your workspace."}
            </p>
          </div>

          {/* Sign in / Sign up */}
          <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => switchMode(false)}
              className={`rounded-lg py-2.5 text-sm font-bold transition-all duration-300 ${
                !isSignup
                  ? "bg-white text-[#123B5D] shadow-sm"
                  : "text-slate-500 hover:text-[#123B5D]"
              }`}
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => switchMode(true)}
              className={`rounded-lg py-2.5 text-sm font-bold transition-all duration-300 ${
                isSignup
                  ? "bg-white text-[#123B5D] shadow-sm"
                  : "text-slate-500 hover:text-[#123B5D]"
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {isSignup && (
              <div>
                <label className="mb-2 block text-xs font-bold text-[#123B5D]">
                  Full Name
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 transition focus-within:border-[#087A45] focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-500/10">
                  <User size={18} className="shrink-0 text-slate-400" />

                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={60}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-2 block text-xs font-bold text-[#123B5D]">
                Email Address
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 transition focus-within:border-[#087A45] focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-500/10">
                <Mail size={18} className="shrink-0 text-slate-400" />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold text-[#123B5D]">
                Password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 transition focus-within:border-[#087A45] focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-500/10">
                <Lock size={18} className="shrink-0 text-slate-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSignup ? "Minimum 6 characters" : "Enter your password"}
                  className="w-full bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="shrink-0 text-slate-400 transition hover:text-[#087A45]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs font-medium text-red-600">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#087A45] to-[#0B9660] py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-900/15 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : isSignup
                  ? "Create Account"
                  : "Sign In to Workspace"}

              {!loading && (
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              )}
            </button>
          </form>

          {/* Bottom text */}
          <div className="mt-5 text-center text-xs text-slate-500">
            {isSignup
              ? "Already have an account?"
              : "Don't have an account?"}

            <button
              type="button"
              onClick={() => switchMode(!isSignup)}
              className="ml-1.5 font-bold text-[#087A45] transition hover:text-[#123B5D]"
            >
              {isSignup ? "Sign In" : "Create Account"}
            </button>
          </div>

          {/* Security */}
          <div className="mt-5 flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-[10px] text-slate-400">
            <ShieldCheck size={14} className="text-[#087A45]" />
            Secure authentication powered by SupportDesk
          </div>
        </div>

        {/* Bottom features */}
        <div className="mt-5 flex items-center justify-center gap-5 text-[10px] font-medium text-slate-400 sm:mt-6">
          <span className="flex items-center gap-1.5">
            <Ticket size={13} className="text-emerald-300" />
            Smart Tickets
          </span>
          <span className="flex items-center gap-1.5">
            <Zap size={13} className="text-amber-300" />
            Real-time
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 size={13} className="text-emerald-300" />
            Reliable
          </span>
        </div>
      </div>
    </main>
  );
}

export default Login;
