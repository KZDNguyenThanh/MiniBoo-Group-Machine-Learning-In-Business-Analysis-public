"use client";

import { Menu, BarChart3, Table2, User } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MLHeader({
  onToggleSidebar,
}: {
  onToggleSidebar: () => void;
}) {
  return (
    <header className="w-full h-16 bg-white/10 border-b border-white/10 backdrop-blur-lg flex items-center justify-between px-6 shadow-sm">
      {/* === LEFT SIDE === */}
      <div className="flex items-center gap-3">
        {/* === Menu Icon (Toggle Sidebar) === */}
        <button
          onClick={onToggleSidebar}
          className="p-2 bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors active:scale-95"
          aria-label="Toggle sidebar"
        >
          <Menu size={18} className="text-white" />
        </button>

        {/* === Title === */}
        <div className="flex items-center gap-2">
          <BarChart3 size={18} className="text-blue-200" />
          <h1 className="font-semibold text-white text-base">Thống kê nhân sự</h1>
        </div>
      </div>

      {/* === RIGHT SIDE === */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          className="bg-white/10 hover:bg-white/20 text-white flex items-center gap-2 h-9 px-3 rounded-lg border border-white/10"
        >
          <Table2 size={16} />
          <span>Chi tiết dữ liệu</span>
        </Button>

        <Button
          variant="ghost"
          className="bg-white/10 hover:bg-white/20 text-white flex items-center gap-2 h-9 px-3 rounded-lg border border-white/10"
        >
          <span>Phạm Trần Thanh Tài</span>
          <User size={16} />
        </Button>
      </div>
    </header>
  );
}
