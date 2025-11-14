"use client";

import { Sidebar } from "@/components/sidebar";
import MLHeader from "@/components/MLHeader";
import MLSubTabs from "@/components/MLSubTabs";
import { motion, AnimatePresence } from "framer-motion";
import { MLDataProvider } from "@/lib/MLDataContext";

export default function MLLayout({ children }: { children: React.ReactNode }) {
  return (
    <MLDataProvider>
      <div className="fixed inset-0 flex bg-gradient-to-b from-[#0560D8] to-[#003A85] text-white">
      {/* === SIDEBAR === */}
      <Sidebar />

      {/* === MAIN AREA === */}
      <div className="flex flex-col flex-1 h-full overflow-hidden">
        {/* HEADER */}
        <MLHeader />

        {/* SUBTABS */}
        <div className="px-6 pt-4 pb-2 shrink-0">
          <MLSubTabs />
        </div>

        {/* PAGE CONTENT AREA — cho phép scroll toàn phần */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-6 pb-6 scrollbar-thin scrollbar-thumb-blue-300 scrollbar-track-blue-100 rounded-t-2xl bg-white/95 text-gray-900">
          {children}
        </div>
      </div>
    </div>
    </MLDataProvider>
  );
}
