"use client";

import Link from "next/link";
import { Cpu } from "lucide-react";

export default function Header() {
  return (
    <header
      className="
        fixed top-0 left-0 w-full z-50 
        backdrop-blur-md bg-[#0B5CF3]/70 
        border-b border-white/10 
        shadow-[0_4px_30px_rgba(0,0,0,0.2)]
        supports-[backdrop-filter]:backdrop-saturate-150
      "
    >
      <div className="max-w-7xl mx-auto px-8 py-4 flex justify-between items-center text-white">
        {/* === Logo === */}
        <div className="flex items-center gap-2">
          <Cpu className="w-6 h-6 text-white" />
          <span className="text-xl font-bold">
            Retain<span className="text-[#BEE3FF]">360</span>
          </span>
        </div>

        {/* === Navigation === */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-white/80">
          <Link href="/#features" className="hover:text-white transition-colors duration-200">
            Tính năng
          </Link>
          <Link href="/#pricing" className="hover:text-white transition-colors duration-200">
            Giá cả
          </Link>
          {/* ✅ Link thật đến trang /about */}
          <Link href="/about" className="hover:text-white transition-colors duration-200">
            Về chúng tôi
          </Link>
          <Link href="/#contact" className="hover:text-white transition-colors duration-200">
            Liên hệ
          </Link>
        </nav>

        {/* === Auth Buttons === */}
        <div className="flex items-center gap-3">
          <Link href="/login">
            <button className="px-5 py-2 rounded-lg bg-white/10 border border-white/20 hover:bg-white/20 transition">
              Đăng nhập
            </button>
          </Link>
          <Link href="/register">
            <button className="px-5 py-2 rounded-lg bg-white text-[#0B5CF3] font-semibold hover:bg-gray-100 transition">
              Đăng ký
            </button>
          </Link>
        </div>
      </div>
    </header>
  );
}
