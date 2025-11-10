"use client";

import { motion } from "framer-motion";
import { Database, Cpu, BarChart2, Target, FileText } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function MLSubTabs() {
  const pathname = usePathname();

  const tabs = [
    { icon: Database, label: "Data & Preprocessing", path: "/ml/data-preprocessing" },
    { icon: Cpu, label: "Model Training", path: "/ml/model-training" },
    { icon: Target, label: "Prediction & Explainability", path: "/ml/prediction" },
    { icon: FileText, label: "Report Summary", path: "/ml/report" },
  ];

  return (
    <motion.div
      className="w-full bg-white/5 border border-white/10 backdrop-blur-md rounded-xl px-4 py-3 shadow-md"
      initial={{ opacity: 0, y: -5 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="grid grid-cols-4 gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = pathname === t.path;

          return (
            <Link
              key={t.label}
              href={t.path}
              className={`flex items-center justify-center gap-2 w-full h-12 rounded-lg font-medium transition-all text-sm 
                ${
                  isActive
                    ? "bg-blue-600 text-white shadow-lg scale-[1.02]"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
            >
              <Icon
                className={`w-4 h-4 transition-colors ${
                  isActive ? "text-white" : "text-blue-300"
                }`}
              />
              {t.label}
            </Link>
          );
        })}
      </div>
    </motion.div>
  );
}
