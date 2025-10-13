"use client";
import { useState, useContext } from "react";
import { useRouter } from "next/navigation";
import { AuthContext } from "../../lib/AuthContext";
import api from "../../services/api";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useContext(AuthContext);
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post("/auth/login", form);
      login(res.data);
      router.push("/stats");
    } catch {
      setError("Sai email hoặc mật khẩu!");
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 to-black">
      <div className="bg-white/10 p-8 rounded-2xl backdrop-blur-md w-96 border border-white/20 shadow-2xl">
        <h2 className="text-3xl font-bold text-center mb-6 text-white">Đăng nhập</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full p-3 rounded-lg bg-black/40 text-white focus:outline-none"
          />
          <input
            type="password"
            placeholder="Mật khẩu"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full p-3 rounded-lg bg-black/40 text-white focus:outline-none"
          />
          {error && <p className="text-red-400 text-sm text-center">{error}</p>}
          <button
            type="submit"
            className="w-full py-3 rounded-lg bg-gradient-to-r from-fuchsia-500 to-cyan-500 text-white font-semibold hover:scale-105 transition"
          >
            Đăng nhập
          </button>
          <p className="text-sm text-gray-300 text-center">
            Chưa có tài khoản?{" "}
            <a href="/register" className="text-cyan-400 hover:underline">
              Đăng ký
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}