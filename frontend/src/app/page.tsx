"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadLinksPreset } from "@tsparticles/preset-links";
import { Howl } from "howler";
import { Volume2, VolumeX, Cpu } from "lucide-react";
import Link from "next/link";

export default function Home() {
  const [init, setInit] = useState(false);
  const [sound, setSound] = useState<Howl | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // 🌌 Init Particle Engine
  useEffect(() => {
    initParticlesEngine(async (engine) => await loadLinksPreset(engine))
      .then(() => setInit(true))
      .catch(console.error);
  }, []);

  // 🎶 Load Ambient Music
  useEffect(() => {
    const ambient = new Howl({
      src: ["/sound/music.mp3"],
      loop: true,
      volume: 0.35,
      html5: true,
    });
    setSound(ambient);
  }, []);

  // 🖱️ Start music on first click
  useEffect(() => {
    const handleFirstClick = () => {
      if (sound && !isPlaying) {
        sound.play();
        setIsPlaying(true);
        document.removeEventListener("click", handleFirstClick);
      }
    };
    document.addEventListener("click", handleFirstClick);
    return () => document.removeEventListener("click", handleFirstClick);
  }, [sound, isPlaying]);

  const toggleMusic = () => {
    if (!sound) return;
    isPlaying ? sound.pause() : sound.play();
    setIsPlaying(!isPlaying);
  };

  if (!init) return null;

  return (
    <main className="relative flex flex-col items-center justify-center min-h-screen overflow-hidden bg-[#0C0F17] text-[#E4E7EE]">
      {/* 🌌 Particle Neural Effect */}
      <Particles
        id="tsparticles"
        options={{
          preset: "links",
          background: { color: "#0C0F17" },
          fpsLimit: 60,
          interactivity: {
            events: { onHover: { enable: true, mode: "repulse" } },
            modes: { repulse: { distance: 120, duration: 0.4 } },
          },
          particles: {
            color: { value: ["#4CC9F0", "#B388EB", "#E4E7EE"] },
            links: {
              enable: true,
              color: "#E4E7EE",
              distance: 140,
              opacity: 0.15,
              width: 1,
            },
            move: { enable: true, speed: 0.5, random: true },
            number: { value: 60 },
            opacity: { value: 0.5 },
            shape: { type: "circle" },
            size: { value: { min: 1, max: 3 } },
          },
        }}
        className="absolute inset-0 -z-10"
      />

      {/* 💫 Soft Gradient Glow */}
      <motion.div
        animate={{
          scale: [1, 1.05, 1],
          rotate: [0, 4, -4, 0],
          opacity: [0.25, 0.5, 0.25],
        }}
        transition={{ duration: 12, repeat: Infinity }}
        className="absolute w-[850px] h-[850px] bg-gradient-to-r from-[#4CC9F0] via-[#B388EB] to-[#72EFDD] rounded-full blur-[200px] opacity-25"
      />

      {/* 🎧 Music Button */}
      <motion.button
        onClick={toggleMusic}
        className="absolute top-6 right-6 z-20 p-3 bg-white/5 border border-white/10 rounded-full backdrop-blur-md hover:scale-110 transition-all shadow-md"
        whileTap={{ scale: 0.9 }}
      >
        {isPlaying ? (
          <Volume2 className="text-[#4CC9F0]" size={22} />
        ) : (
          <VolumeX className="text-[#B388EB]" size={22} />
        )}
      </motion.button>

      {/* 🧬 Logo */}
      <motion.div
        className="absolute top-6 left-8 flex items-center gap-3 z-20"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2 }}
      >
        <Cpu className="text-[#4CC9F0] w-6 h-6" />
        <span className="text-lg font-semibold tracking-wide text-[#E4E7EE]">
          Retain<span className="text-[#B388EB]">360</span>
        </span>
      </motion.div>

      {/* 🌠 Main Content */}
      <section className="z-10 text-center px-6">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2 }}
          className="text-6xl md:text-7xl font-extrabold bg-gradient-to-r from-[#4CC9F0] via-[#B388EB] to-[#72EFDD] bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(180,180,255,0.15)]"
        >
          ML Web App Dashboard
        </motion.h1>

        {/* 🪞 Neumorphic Glass Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 1 }}
          whileHover={{
            scale: 1.03,
            boxShadow: "0 0 25px rgba(76,201,240,0.15)",
          }}
          className="mt-10 mx-auto max-w-2xl p-8 rounded-2xl backdrop-blur-lg 
          bg-[#161B26]/70 border border-white/10 shadow-[inset_4px_4px_10px_rgba(0,0,0,0.8),inset_-4px_-4px_10px_rgba(255,255,255,0.05)]"
        >
          <p className="text-[#A0A4B8] text-lg leading-relaxed">
            Nền tảng{" "}
            <span className="text-[#4CC9F0] font-semibold">
              Machine Learning
            </span>{" "}
            ứng dụng trong{" "}
            <span className="text-[#B388EB] font-semibold">
              Phân tích nhân sự
            </span>{" "}
            giúp doanh nghiệp{" "}
            <span className="text-[#72EFDD] font-semibold">
              dự đoán – ngăn ngừa – tối ưu
            </span>{" "}
            tỷ lệ nghỉ việc bằng dữ liệu và trí tuệ nhân tạo.
          </p>
        </motion.div>

        {/* 🔹 Buttons */}
        <motion.div
          className="flex justify-center gap-6 mt-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 1.2 }}
        >
          <ActionButton
            href="/login"
            label="Đăng nhập"
            gradient="from-[#4CC9F0] to-[#B388EB]"
          />
          <ActionButton href="/register" label="Đăng ký" outlined />
        </motion.div>
      </section>

      {/* 🧾 Footer */}
      <footer className="absolute bottom-6 text-[#A0A4B8] text-sm z-10">
        © 2025{" "}
        <span className="text-[#E4E7EE]/90 font-semibold">
          Machine Learning in Business Analytics
        </span>{" "}
        — Developed by <span className="text-[#4CC9F0]">MiniBoo</span> 🎧
      </footer>
    </main>
  );
}

/* --------------------------------
 🔹 Reusable Button Component
-------------------------------- */
function ActionButton({
  href,
  label,
  gradient,
  outlined = false,
}: {
  href: string;
  label: string;
  gradient?: string;
  outlined?: boolean;
}) {
  const baseStyle =
    "px-10 py-3 rounded-xl font-semibold transition-all duration-300 shadow-md backdrop-blur-lg text-[#E4E7EE]";
  const variant = outlined
    ? "border border-white/20 hover:border-[#4CC9F0]/40"
    : `bg-gradient-to-r ${gradient} hover:shadow-[0_0_20px_rgba(76,201,240,0.35)]`;

  return (
    <Link href={href}>
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        className={`${baseStyle} ${variant}`}
      >
        {label}
      </motion.button>
    </Link>
  );
}
