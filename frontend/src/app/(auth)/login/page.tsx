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
    <main className="min-h-screen flex items-center justify-center bg-[#0C0F17] relative overflow-hidden text-[#E4E7EE]">
      {/*Background gradient glow */}
      <motion.div
        animate={{
          scale: [1, 1.05, 1],
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{ duration: 10, repeat: Infinity }}
        className="absolute w-[700px] h-[700px] bg-gradient-to-r from-[#4CC9F0] via-[#B388EB] to-[#72EFDD] blur-[180px] opacity-20"
      />

      {/*Back to Home Button */}
      <Link href="/">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="absolute top-6 left-6 z-20 flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full backdrop-blur-md hover:bg-white/10 transition-all shadow-md text-[#E4E7EE]"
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
        className="relative z-10 bg-[#161B26]/70 backdrop-blur-md border border-white/10 shadow-[inset_4px_4px_10px_rgba(0,0,0,0.8),inset_-4px_-4px_10px_rgba(255,255,255,0.05)] p-8 rounded-2xl w-[380px] md:w-[420px]"
      >
        <h2 className="text-3xl font-bold text-center mb-6 bg-gradient-to-r from-[#4CC9F0] to-[#B388EB] bg-clip-text text-transparent">
          Đăng nhập
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div className="relative">
            <Mail className="absolute left-3 top-3.5 text-[#A0A4B8]" size={20} />
            <input
              type="email"
              required
              placeholder="Email của bạn"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full pl-10 p-3 rounded-lg bg-[#0C0F17]/50 text-[#E4E7EE] border border-white/10 focus:outline-none focus:border-[#4CC9F0]/50 transition"
            />
          </div>

          {/* Password */}
          <div className="relative">
            <Lock className="absolute left-3 top-3.5 text-[#A0A4B8]" size={20} />
            <input
              type="password"
              required
              placeholder="Mật khẩu"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full pl-10 p-3 rounded-lg bg-[#0C0F17]/50 text-[#E4E7EE] border border-white/10 focus:outline-none focus:border-[#B388EB]/50 transition"
            />
          </div>

          {/* Remember + Forgot */}
          <div className="flex items-center justify-between text-sm text-[#A0A4B8]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.remember}
                onChange={(e) =>
                  setForm({ ...form, remember: e.target.checked })
                }
                className="accent-[#4CC9F0]"
              />
              Ghi nhớ đăng nhập
            </label>
            <Link
              href="/forgot-password"
              className="text-[#4CC9F0] hover:underline"
            >
              Quên mật khẩu?
            </Link>
          </div>

          {/* Error message */}
          {error && (
            <p className="text-red-400 text-sm text-center -mt-2">{error}</p>
          )}

          {/* Submit button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg font-semibold bg-gradient-to-r from-[#4CC9F0] to-[#B388EB] text-[#0C0F17] hover:shadow-[0_0_20px_rgba(76,201,240,0.35)] transition"
          >
            {loading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.2 }}
                className="w-5 h-5 border-2 border-[#0C0F17] border-t-transparent rounded-full mx-auto"
              />
            ) : (
              <span className="flex items-center justify-center gap-2">
                <LogIn size={18} /> Đăng nhập
              </span>
            )}
          </motion.button>

          {/* Register link */}
          <p className="text-sm text-[#A0A4B8] text-center">
            Chưa có tài khoản?{" "}
            <Link
              href="/register"
              className="text-[#B388EB] font-medium hover:underline"
            >
              Đăng ký ngay
            </Link>
          </p>
        </form>
      </motion.div>
    </main>
  );
}
