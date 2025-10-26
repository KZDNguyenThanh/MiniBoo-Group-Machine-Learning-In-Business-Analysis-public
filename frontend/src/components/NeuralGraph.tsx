"use client";
import { motion } from "framer-motion";

const nodes = [
  [50, 80, "#BEE3FF"],
  [95, 45, "#FFFFFF"],
  [95, 115, "#FFFFFF"],
  [150, 80, "#BEE3FF"],
  [200, 80, "#72EFDD"],
];
const links = [
  [50, 80, 95, 45],
  [50, 80, 95, 115],
  [100, 45, 150, 80],
  [100, 115, 150, 80],
  [155, 80, 200, 80],
];

export default function NeuralGraph() {
  return (
    <div className="relative w-[340px] h-[240px] bg-white/10 border border-white/20 rounded-2xl hidden md:block backdrop-blur-md shadow-lg overflow-hidden">
      {/* ✨ Halo energy field */}
      <motion.div
        className="absolute -inset-10 rounded-full bg-gradient-to-r from-[#4CC9F0]/30 via-[#B388EB]/25 to-[#72EFDD]/30 blur-[80px] -z-10"
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      />

      {/* Status tag */}
      <span className="absolute top-3 right-3 text-xs text-green-400 bg-green-400/10 px-2 py-0.5 rounded-md animate-pulse">
        ● AI đang phân tích
      </span>

      {/* === Neural SVG === */}
      <svg viewBox="0 0 240 160" className="absolute inset-0 m-auto opacity-90">
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* === CONNECTING LINES + FLOW === */}
        {links.map(([x1, y1, x2, y2], i) => (
          <g key={`link-${i}`}>
            <motion.line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#BEE3FF"
              strokeWidth="1.5"
              strokeOpacity="0.25"
              filter="url(#glow)"
              animate={{ opacity: [0.3, 0.8, 0.3] }}
              transition={{ duration: 3, repeat: Infinity, delay: i * 0.4 }}
            />
            <motion.circle
              r="3"
              fill="#72EFDD"
              filter="url(#glow)"
              animate={{ cx: [x1, x2], cy: [y1, y2] }}
              transition={{
                duration: 3,
                repeat: Infinity,
                repeatType: "reverse",
                delay: i * 0.4,
                ease: "easeInOut",
              }}
            />
          </g>
        ))}

        {/* === GLOWING NODES === */}
        {nodes.map(([cx, cy, color], i) => (
          <g key={`node-${i}`}>
            <motion.circle
              cx={cx}
              cy={cy}
              r="10"
              fill={color as string}
              filter="url(#glow)"
              animate={{ opacity: [0.1, 0.6, 0.1], scale: [1, 1.3, 1] }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
            />
            <motion.circle
              cx={cx}
              cy={cy}
              r="5"
              fill={color as string}
              animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.15, 1] }}
              transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
            />
          </g>
        ))}
      </svg>

      {/* === Caption === */}
      <p className="absolute bottom-3 left-3 text-xs text-white/80">
        Dự đoán chính xác{" "}
        <span className="text-[#BEE3FF] font-semibold">với độ tin cậy cao</span>
      </p>
    </div>
  );
}
