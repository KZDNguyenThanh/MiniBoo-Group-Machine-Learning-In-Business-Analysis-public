"use client";

import { useState } from "react";
import { Sidebar } from "@/components/sidebar";
import MLHeader from "@/components/MLHeader";
import MLSubTabs from "@/components/MLSubTabs";
import { motion, AnimatePresence } from "framer-motion";

export default function MLLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="fixed inset-0 flex bg-gradient-to-b from-[#0560D8] to-[#003A85] text-white">
      {/* === SIDEBAR === */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            {/* Overlay */}
            <motion.div
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[90]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
            />

            {/* Sidebar Panel */}
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 20 }}
              className="fixed left-0 top-0 h-full w-[260px] bg-[#0B2F5C]/95 backdrop-blur-md border-r border-white/10 flex flex-col z-[100]"
            >
              <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* === MAIN AREA === */}
      <div className="flex flex-col flex-1 h-full overflow-hidden">
        {/* HEADER */}
        <MLHeader onToggleSidebar={() => setSidebarOpen((p) => !p)} />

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
  );
}
