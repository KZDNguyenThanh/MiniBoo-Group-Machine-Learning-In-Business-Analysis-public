"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadLinksPreset } from "@tsparticles/preset-links";
import NeuralGraph from "@/components/NeuralGraph";
import FeatureCard from "@/components/FeatureCard";
import Header from "@/components/LandingHeader";
import { Brain, BarChart3, Lock, Play, ArrowRight } from "lucide-react";

export default function Home() {
  const [init, setInit] = useState(false);
  useEffect(() => {
    initParticlesEngine(async (e) => await loadLinksPreset(e)).then(() => setInit(true));
  }, []);
  if (!init) return null;

  return (
    <main className="relative min-h-screen text-white overflow-hidden flex flex-col" style={{ background: 'linear-gradient(180deg, #0560D8 0%, #003A85 100%)' }}>
      {/* Fixed Header */}
      <Header />

      {/* Background Particles */}
      <Particles
        id="tsparticles"
        options={{
          preset: "links",
          background: { color: "transparent" },
          fpsLimit: 60,
          particles: {
            color: { value: ["#FFFFFF", "#93C5FD"] },
            links: { enable: true, color: "#ffffff", opacity: 0.1, distance: 140 },
            move: { enable: true, speed: 0.5 },
            number: { value: 60 },
            opacity: { value: 0.4 },
            size: { value: { min: 1, max: 3 } },
          },
        }}
        className="absolute inset-0 -z-10"
      />

      {/*Main*/}
      <div className="pt-24">
        <section className="flex flex-col md:flex-row justify-between items-center px-10 mt-8 max-w-7xl mx-auto gap-10">
          <HeroText />
          <NeuralGraph />
        </section>

        {/*Feature Selection*/}
        <section
          id="features"
          className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto mt-20 px-6 pb-20"
        >
          <FeatureCard
            title="AI Dự đoán"
            desc="Thuật toán học máy tiên tiến dự đoán khả năng nghỉ việc của nhân viên với độ chính xác cao."
            icon={<Brain className="w-10 h-10 text-[#72EFDD]" />}
          />
          <FeatureCard
            title="Phân tích theo thời gian thực"
            desc="Dashboard trực quan hiển thị dữ liệu nhân sự và xu hướng nghỉ việc theo thời gian thực."
            icon={<BarChart3 className="w-10 h-10 text-[#B388EB]" />}
          />
          <FeatureCard
            title="Bảo mật Tuyệt đối"
            desc="Mã hóa end-to-end và tuân thủ các tiêu chuẩn bảo mật quốc tế cho dữ liệu nhạy cảm."
            icon={<Lock className="w-10 h-10 text-[#4CC9F0]" />}
          />
        </section>

        {/*Footer*/}
        <footer className="bg-[#0939A1]/50 py-6 text-center text-sm text-white/70">
          © 2025 Retain360 — Powered by MiniBoo Team | Machine Learning in Business Analytics
        </footer>
      </div>
    </main>
  );
}

/* ===== Hero Section ===== */
function HeroText() {
  return (
    <div className="max-w-xl text-center md:text-left">
      <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
        Phân tích dữ liệu nhân sự bằng{" "}
        <span className="text-[#BEE3FF]">Trí tuệ Nhân tạo</span>
      </h1>

      <p className="mt-6 text-white/80 leading-relaxed">
        Giải pháp dự đoán nghỉ việc và tối ưu nhân sự dành cho doanh nghiệp hiện đại.
        Nâng cao hiệu quả quản lý với sức mạnh của AI.
      </p>

      {/* === Buttons (Chỉ giữ 2 nút chính) === */}
      <div className="mt-8 flex flex-wrap md:justify-start justify-center gap-4">
        <button className="px-6 py-3 rounded-xl bg-white text-[#0B5CF3] font-semibold hover:bg-gray-100 transition flex items-center gap-2">
          Khám phá ngay <ArrowRight size={18} />
        </button>
        <button className="px-6 py-3 rounded-xl border border-white/40 text-white font-semibold hover:bg-white/20 transition flex items-center gap-2">
          <Play size={18} /> Xem Demo
        </button>
      </div>

      {/* === Stats Row === */}
      <div className="flex flex-wrap justify-center md:justify-start gap-10 mt-10 text-white/90 font-medium">
        <div>
          <span className="text-2xl font-bold text-white">95%</span>
          <br />Độ chính xác
        </div>
        <div>
          <span className="text-2xl font-bold text-white">1000+</span>
          <br />Doanh nghiệp
        </div>
        <div>
          <span className="text-2xl font-bold text-white">24/7</span>
          <br />Hỗ trợ
        </div>
      </div>
    </div>
  );
}
