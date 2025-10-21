"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "../../../services/api"

export default function RegisterPage() {
  const router = useRouter();

  // ✅ Thêm username (bắt buộc)
  const [form, setForm] = useState({
    username: "",
    fullname: "",
    email: "",
    password: "",
  });
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // ✅ Gửi đúng cấu trúc backend yêu cầu
      await api.post("/auth/signup", form);

      setMsg("Đăng ký thành công! Chuyển hướng đến đăng nhập...");
      setTimeout(() => router.push("/login"), 1500);
    } catch (err: any) {
      console.error("❌ Signup error:", err.response?.data || err.message);
      setMsg(err.response?.data?.detail || "Email đã tồn tại hoặc lỗi hệ thống!");
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gradient-to-br from-black to-gray-900">
      <div className="bg-white/10 p-8 rounded-2xl backdrop-blur-md w-96 border border-white/20 shadow-2xl">
        <h2 className="text-3xl font-bold text-center mb-6 text-white">
          Đăng ký tài khoản
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 🆕 Thêm input username */}
          <input
            type="text"
            placeholder="Tên đăng nhập"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            className="w-full p-3 rounded-lg bg-black/40 text-white focus:outline-none"
            required
          />

          <input
            type="text"
            placeholder="Họ và tên"
            value={form.fullname}
            onChange={(e) => setForm({ ...form, fullname: e.target.value })}
            className="w-full p-3 rounded-lg bg-black/40 text-white focus:outline-none"
          />

          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full p-3 rounded-lg bg-black/40 text-white focus:outline-none"
            required
          />

          <input
            type="password"
            placeholder="Mật khẩu"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full p-3 rounded-lg bg-black/40 text-white focus:outline-none"
            required
          />

          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-white font-semibold hover:scale-105 transition"
          >
            Đăng ký
          </button>

          {msg && <p className="text-center text-gray-300 text-sm">{msg}</p>}

          <p className="text-sm text-gray-300 text-center">
            Đã có tài khoản?{" "}
            <a href="/login" className="text-cyan-400 hover:underline">
              Đăng nhập
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
