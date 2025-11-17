"use client";
import { motion } from "framer-motion";
import { ReactNode } from "react";

export default function FeatureCard({
  title,
  desc,
  icon,
}: {
  title: string;
  desc: string;
  icon: ReactNode;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      transition={{ type: "spring", stiffness: 200, damping: 10 }}
      className="p-6 bg-white/10 rounded-2xl border border-white/20 backdrop-blur-md text-left shadow-lg"
    >
      <div className="mb-3">{icon}</div>
      <h3 className="text-lg font-semibold mb-2 text-white">{title}</h3>
      <p className="text-white/80 text-sm leading-relaxed">{desc}</p>
    </motion.div>
  );
}