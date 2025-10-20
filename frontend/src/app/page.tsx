"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { useEffect, useState } from "react";
import { Howl } from "howler";
import { Volume2, VolumeX } from "lucide-react";
import { loadLinksPreset } from "@tsparticles/preset-links";

export default function Home() {
  const [init, setInit] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sound, setSound] = useState<Howl | null>(null);

  // 🎆 Khởi tạo particle (AI Neural Network effect)
  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadLinksPreset(engine);
    }).then(() => setInit(true));
  }, []);

  // 🎧 Load nhạc nền (nhưng KHÔNG auto-play — tuân thủ policy)
  useEffect(() => {
    const ambient = new Howl({
      src: ["/sound/music.mp3"], // Đặt file vào /public/sounds/
      loop: true,
      volume: 0.35,
      html5: true, // ✅ cho phép phát trên Chrome
    });

    ambient.on("load", () => console.log("🎵 Ambient loaded"));
    ambient.on("play", () => console.log("▶️ Music started"));
    ambient.on("pause", () => console.log("⏸️ Music paused"));
    ambient.on("stop", () => console.log("⏹️ Music stopped"));

    setSound(ambient);
  }, []);

  // 🎮 Cho phép auto bật nhạc sau lần click đầu tiên
  useEffect(() => {
    const startMusicOnFirstClick = () => {
      if (sound && !isPlaying) {
        sound.play();
        setIsPlaying(true);
        document.removeEventListener("click", startMusicOnFirstClick);
      }
    };
    document.addEventListener("click", startMusicOnFirstClick);
    return () => document.removeEventListener("click", startMusicOnFirstClick);
  }, [sound, isPlaying]);

  // 🔘 Nút bật/tắt nhạc
  const toggleMusic = () => {
    if (!sound) return;
    if (isPlaying) {
      sound.pause();
      setIsPlaying(false);
    } else {
      sound.play();
      setIsPlaying(true);
    }
  };

  if (!init) return null; // Chờ particles load

  return (
    <main className="relative flex flex-col items-center justify-center min-h-screen overflow-hidden bg-[#030014] text-white">
      {/* 🌌 Particle Background */}
      <Particles
        id="tsparticles"
        options={{
          preset: "links",
          background: { color: "#030014" },
          fpsLimit: 60,
          interactivity: {
            events: {
              onHover: { enable: true, mode: "repulse" },
              resize: { enable: true }, // ✅ fix type error
            },
            modes: { repulse: { distance: 120, duration: 0.4 } },
          },
          particles: {
            color: { value: ["#00ffff", "#ff00ff", "#ffffff"] },
            links: {
              enable: true,
              color: "#ffffff",
              distance: 140,
              opacity: 0.25,
              width: 1,
            },
            move: { enable: true, speed: 0.7, random: true, outModes: "out" },
            number: { value: 60 },
            opacity: { value: 0.6 },
            shape: { type: "circle" },
            size: { value: { min: 1, max: 3 } },
          },
          detectRetina: true,
        }}
        className="absolute inset-0 -z-10"
      />

      {/* 💫 Gradient Glow Background */}
      <motion.div
        animate={{
          scale: [1, 1.05, 1],
          rotate: [0, 6, -6, 0],
          opacity: [0.3, 0.7, 0.3],
        }}
        transition={{ duration: 12, repeat: Infinity }}
        className="absolute w-[900px] h-[900px] bg-gradient-to-r from-fuchsia-600 via-cyan-500 to-purple-600 rounded-full blur-[180px] opacity-40"
      />

      {/* 🔘 Nút bật/tắt nhạc */}
      <motion.button
        onClick={toggleMusic}
        className="absolute top-6 right-6 bg-white/10 border border-white/20 rounded-full p-3 backdrop-blur-md hover:scale-110 transition-all shadow-md z-20"
        whileTap={{ scale: 0.9 }}
      >
        {isPlaying ? (
          <Volume2 className="text-cyan-400" size={22} />
        ) : (
          <VolumeX className="text-fuchsia-400" size={22} />
        )}
      </motion.button>

      {/* 📘 Nội dung chính */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.5 }}
        className="z-10 flex flex-col items-center text-center p-6"
      >
        <motion.h1
          animate={{
            textShadow: [
              "0 0 10px #00ffff",
              "0 0 25px #ff00ff",
              "0 0 10px #00ffff",
            ],
          }}
          transition={{ duration: 3, repeat: Infinity, repeatType: "mirror" }}
          className="text-6xl md:text-7xl font-extrabold bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-purple-400 bg-clip-text text-transparent drop-shadow-2xl"
        >
          ML Web App Dashboard
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 1 }}
          className="mt-6 text-gray-300 text-lg max-w-xl leading-relaxed"
        >
          Trải nghiệm nền tảng{" "}
          <span className="text-fuchsia-400">Machine Learning</span> thế hệ mới
          dành cho{" "}
          <span className="text-cyan-400">HR Analytics</span> — nơi{" "}
          <span className="text-purple-400">dữ liệu và trí tuệ nhân tạo</span>{" "}
          hòa quyện.
        </motion.p>

        {/* 🔹 Buttons */}
        <motion.div
          className="flex gap-6 mt-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 1.2 }}
        >
          <Link href="/login">
            <motion.button
              whileHover={{
                scale: 1.08,
                boxShadow: "0 0 25px rgba(0,255,255,0.7)",
              }}
              whileTap={{ scale: 0.95 }}
              className="px-10 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-fuchsia-500 font-semibold text-white transition-all duration-300 shadow-md"
            >
              Đăng nhập
            </motion.button>
          </Link>

          <Link href="/register">
            <motion.button
              whileHover={{
                scale: 1.08,
                boxShadow: "0 0 25px rgba(255,255,255,0.3)",
              }}
              whileTap={{ scale: 0.95 }}
              className="px-10 py-3 rounded-xl border border-white/30 font-semibold text-white backdrop-blur-lg transition-all duration-300"
            >
              Đăng ký
            </motion.button>
          </Link>
        </motion.div>
      </motion.div>

      {/* Footer */}
      <footer className="absolute bottom-6 text-gray-500 text-sm z-10">
        © 2025{" "}
        <span className="text-white/80 font-semibold">
          Machine Learning in Business Analytics
        </span>{" "}
        — Developed by{" "}
        <span className="text-cyan-400">MiniBoo</span> 🎧
      </footer>
    </main>
  );
}
