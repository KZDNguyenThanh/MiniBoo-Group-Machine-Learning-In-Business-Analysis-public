"use client";

import { useState, useContext } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { AuthContext } from "../../../lib/AuthContext";
import api from "../../../services/api";
import { Mail, Lock, LogIn, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useContext(AuthContext);

  const [form, setForm] = useState({
    email: "",
    password: "",
    remember: false,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await api.post("/auth/login", form);
      login(res.data);
      router.push("/stats");
    } catch {
      setError("Sai email hoặc mật khẩu!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center relative overflow-hidden text-white" style={{ background: 'linear-gradient(180deg, #0560D8 0%, #003A85 100%)' }}>
      {/*Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-80 h-80 bg-white/5 rounded-full blur-3xl"></div>
      </div>

      {/*Back to Home Button */}
      <Link href="/">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="absolute top-6 left-6 z-20 flex items-center gap-2 px-4 py-2 bg-white/10 border border-white/20 rounded-full backdrop-blur-md hover:bg-white/15 transition-all text-white"
        >
          <ArrowLeft size={18} />
          <span className="text-sm font-medium">Trang chủ</span>
        </motion.button>
      </Link>

      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
        className="relative z-10 bg-[#2B4A8C]/40 backdrop-blur-xl border border-white/20 shadow-2xl p-8 rounded-3xl w-[380px] md:w-[420px]"
      >
        {/* Logo/Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm border border-white/20">
            <LogIn className="w-8 h-8 text-white" />
          </div>
        </div>

        <h2 className="text-3xl font-bold text-center mb-2 text-white">
          Retain 360
        </h2>
        <p className="text-center text-white/70 text-sm mb-6">Nền tảng quản lý thông tin nhân sự thông minh</p>

        {/* Tab buttons */}
        <div className="flex gap-1 mb-6 bg-white/5 rounded-xl p-1.5 backdrop-blur-sm">
          <button 
            type="button"
            className="flex-1 py-2.5 rounded-lg bg-blue-600 text-white font-semibold shadow-lg transition-all"
          >
            Đăng nhập
          </button>
          <Link href="/register" className="flex-1">
            <button 
              type="button"
              className="w-full py-2.5 rounded-lg text-white/80 font-semibold hover:text-white hover:bg-white/10 transition-all"
            >
              Đăng ký
            </button>
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-white/90 mb-2">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3.5 text-white/50" size={20} />
              <input
                type="email"
                required
                placeholder="Nhập Email của bạn"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full pl-10 p-3 rounded-lg bg-white/10 text-white placeholder:text-white/40 border border-white/20 focus:outline-none focus:border-white/40 transition backdrop-blur-sm"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-white/90 mb-2">Mật khẩu</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 text-white/50" size={20} />
              <input
                type="password"
                required
                placeholder="Nhập mật khẩu"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full pl-10 p-3 rounded-lg bg-white/10 text-white placeholder:text-white/40 border border-white/20 focus:outline-none focus:border-white/40 transition backdrop-blur-sm"
              />
            </div>
          </div>

          {/* Remember + Forgot */}
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 cursor-pointer text-white/70">
              <input
                type="checkbox"
                checked={form.remember}
                onChange={(e) =>
                  setForm({ ...form, remember: e.target.checked })
                }
                className="accent-blue-400"
              />
              Ghi nhớ đăng nhập
            </label>
            <Link
              href="/forgot-password"
              className="text-blue-300 hover:underline"
            >
              Quên mật khẩu?
            </Link>
          </div>

          {/* Error message */}
          {error && (
            <p className="text-red-300 text-sm text-center bg-red-500/20 p-2 rounded-lg">{error}</p>
          )}

          {/* Submit button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg font-semibold bg-blue-500 hover:bg-blue-600 text-white transition shadow-lg"
          >
            {loading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.2 }}
                className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mx-auto"
              />
            ) : (
              "Đăng nhập"
            )}
          </motion.button>
        </form>

        {/* Register link */}
        <p className="text-sm text-white/70 text-center mt-6">
          Bằng cách tiếp tục, bạn đồng ý với{" "}
          <Link href="/terms" className="text-blue-300 hover:underline">
            Điều khoản dịch vụ
          </Link>{" "}
          của chúng tôi
        </p>
      </motion.div>
    </main>
  );
}
