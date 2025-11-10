"use client";

import { Sidebar } from "@/components/sidebar";

export default function StatsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-screen text-white"
      style={{
        background: "linear-gradient(180deg, #0560D8 0%, #003A85 100%)",
      }}
    >
      <Sidebar /> {/* ✅ Sidebar toggle */}
      <main className="p-6">{children}</main>
    </div>
  );
}
