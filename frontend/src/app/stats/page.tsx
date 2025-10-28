"use client";

import { useState, useEffect, useContext, useRef } from "react";
import { useRouter } from "next/navigation";
import { AuthContext } from "../../lib/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  TrendingUp,
  DollarSign,
  Briefcase,
  Award,
  Calendar,
  Heart,
  GraduationCap,
  Building2,
  UserCheck,
  Brain,
  Menu,
  X,
  User,
  LogOut,
  Search,
  Filter,
  BarChart3,
  PieChart as PieChartIcon,
  LineChart as LineChartIcon,
  Activity,
  Target,
  Zap,
  Clock,
  Globe,
  CheckCircle,
  Upload,
  Download,
  Settings,
  BarChart2,
} from "lucide-react";

export default function StatsPage() {
  const router = useRouter();
  const { user, logout } = useContext(AuthContext);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<"statistics" | "ml">("statistics");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };

    if (userMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [userMenuOpen]);

  return (
    <div className="min-h-screen relative" style={{ background: 'linear-gradient(180deg, #0560D8 0%, #003A85 100%)' }}>
      {/* Backdrop Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60]"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ type: "spring", damping: 20 }}
            className="fixed left-0 top-0 h-full w-[280px] bg-[#0B2F5C]/95 backdrop-blur-md border-r border-white/10 flex flex-col z-[100]"
          >
            {/* Logo */}
            <div className="p-6 border-b border-white/10">
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                  <Target className="w-5 h-5 text-white" />
                </div>
                Retain 360
              </h1>
            </div>

            {/* Menu Tabs */}
            <div className="p-4 space-y-2">
              <button
                onClick={() => setActiveTab("statistics")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  activeTab === "statistics"
                    ? "bg-blue-600 text-white shadow-lg"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <BarChart3 className="w-5 h-5" />
                <span className="font-semibold">Statistics</span>
              </button>
              
              <button
                onClick={() => setActiveTab("ml")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  activeTab === "ml"
                    ? "bg-blue-600 text-white shadow-lg"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Brain className="w-5 h-5" />
                <span className="font-semibold">Machine learning</span>
              </button>
            </div>

            {/* Spacer */}
            <div className="flex-1"></div>

            {/* User Avatar at Bottom */}
            <div className="p-4 border-t border-white/10">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-white" />
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content - Full Width */}
      <div className="min-h-screen flex flex-col">
        {/* Top Header */}
        <header className="bg-[#0B2F5C]/30 backdrop-blur-md border-b border-white/10 px-6 py-4 flex items-center justify-between relative z-50">
          {/* Left: Menu Toggle + Title */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <Menu className="w-6 h-6 text-white" />
            </button>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                {activeTab === "statistics" ? (
                  <>
                    <Activity className="w-5 h-5" />
                    Thống kê nhân sự
                  </>
                ) : (
                  <>
                    <Brain className="w-5 h-5" />
                    Huấn luyện & Dự báo trí tuệ nhân tạo
                  </>
                )}
              </h2>
            </div>
          </div>

          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-3 px-4 py-2 bg-white/10 hover:bg-white/15 rounded-lg transition-all border border-white/20"
            >
              <span className="text-white font-medium">{user?.fullname || "User"}</span>
              <User className="w-5 h-5 text-white" />
            </button>

            <AnimatePresence>
              {userMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute right-0 top-full mt-2 w-48 bg-[#0B2F5C]/95 backdrop-blur-md border border-white/20 rounded-lg shadow-xl overflow-hidden z-[60]"
                >
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-white hover:bg-white/10 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 p-6 overflow-auto">
          {activeTab === "statistics" && <StatisticsContent />}
          {activeTab === "ml" && <MachineLearningContent />}
        </div>
      </div>
    </div>
  );
}

// Statistics Content Component
function StatisticsContent() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Chức năng thống kê */}
        <div className="lg:col-span-3 bg-[#1E3A5F]/50 backdrop-blur-md border border-white/10 rounded-xl p-4">
          <div className="mb-4">
            <h3 className="text-white font-semibold mb-2 flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Chức năng thống kê
            </h3>
            <div className="flex items-center gap-2 px-3 py-2 bg-white/10 rounded-lg border border-white/20">
              <Search className="w-4 h-4 text-white/50" />
              <input 
                type="text" 
                placeholder="Tỷ lệ nghỉ việc chung"
                className="bg-transparent border-none outline-none text-white text-sm flex-1"
              />
            </div>
          </div>

          <div className="space-y-1">
            {[
              { icon: Users, label: "Theo giới tính" },
              { icon: Search, label: "Theo giới" },
              { icon: Users, label: "Theo độ tuổi" },
              { icon: Building2, label: "Theo phòng ban" },
              { icon: Globe, label: "Theo mức lương" },
              { icon: Clock, label: "Theo thâm niên" },
              { icon: Activity, label: "Theo lĩnh vực học" },
              { icon: Heart, label: "Theo mức lương" },
              { icon: CheckCircle, label: "Tổng hợp theo năm" },
            ].map((item, idx) => (
              <button
                key={idx}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-white/80 hover:bg-white/10 rounded-lg transition-colors text-sm"
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Middle: Danh sách dữ liệu IBM HR */}
        <div className="lg:col-span-4 bg-[#1E3A5F]/50 backdrop-blur-md border border-white/10 rounded-xl p-4">
          <h3 className="text-white font-semibold mb-4">Danh sách dữ liệu IBM HR</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-white/70">Năm</span>
              <div className="flex gap-2">
                <button className="px-3 py-1 bg-blue-600 text-white rounded">Năm</button>
                <button className="px-3 py-1 bg-white/10 text-white/70 rounded hover:bg-white/20">Phòng ban</button>
                <button className="px-3 py-1 bg-white/10 text-white/70 rounded hover:bg-white/20">Vị trí công việc</button>
                <button className="px-3 py-1 bg-white/10 text-white/70 rounded hover:bg-white/20">Mức lương</button>
              </div>
            </div>
            <div className="h-64 bg-white/5 rounded-lg border border-white/10 flex items-center justify-center">
              <p className="text-white/50">Data table placeholder</p>
            </div>
          </div>
        </div>

        {/* Right: Chart */}
        <div className="lg:col-span-5 bg-[#1E3A5F]/50 backdrop-blur-md border border-white/10 rounded-xl p-4">
          <h3 className="text-white font-semibold mb-4">Tỷ lệ nghỉ việc chung</h3>
          <div className="h-80 bg-white/5 rounded-lg border border-white/10 flex items-center justify-center">
            <div className="text-center">
              <PieChartIcon className="w-16 h-16 text-white/30 mx-auto mb-2" />
              <p className="text-white/50">Chart visualization</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Machine Learning Content Component
function MachineLearningContent() {
  return (
    <div className="space-y-4">
      {/* Top Info Bar */}
      <div className="bg-[#1E3A5F]/50 backdrop-blur-md border border-white/10 rounded-xl p-4">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <Brain className="w-5 h-5" />
          Huấn luyện & Dự báo trí tuệ nhân tạo
        </h3>
      </div>

      {/* 2 Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Chức năng Machine Learning */}
        <div className="lg:col-span-3 bg-[#1E3A5F]/50 backdrop-blur-md border border-white/10 rounded-xl p-4">
          <h3 className="text-white font-semibold mb-4">Chức năng Machine Learning</h3>
          
          <div className="space-y-2">
            {[
              { icon: Brain, label: "Huấn luyện mô hình" },
              { icon: Activity, label: "Dự đoán dữ liệu mới" },
              { icon: BarChart2, label: "Đánh giá hiệu suất" },
              { icon: Settings, label: "So sánh mô hình" },
              { icon: CheckCircle, label: "Quản lý mô hình đã lưu" },
            ].map((item, idx) => (
              <button
                key={idx}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-white/80 hover:bg-white/10 rounded-lg transition-colors text-sm"
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Middle: Cấu hình huấn luyện và kết quả */}
        <div className="lg:col-span-4 bg-[#1E3A5F]/50 backdrop-blur-md border border-white/10 rounded-xl p-4">
          <h3 className="text-white font-semibold mb-4">Cấu hình huấn luyện và dữ liệu</h3>
          
          <div className="space-y-4">
            <div className="p-3 bg-white/5 rounded-lg border border-white/10">
              <p className="text-white/70 text-sm mb-2">Tải lên dữ liệu (.csv)</p>
              <button className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                <Upload className="w-4 h-4" />
                Choose dataset
              </button>
            </div>

            <div className="p-3 bg-white/5 rounded-lg border border-white/10">
              <p className="text-white/70 text-sm mb-2">Chọn thuật toán</p>
              <select className="w-full px-3 py-2 bg-white/10 text-white rounded-lg border border-white/20">
                <option>Random Forest</option>
                <option>XGBoost</option>
                <option>Neural Network</option>
              </select>
            </div>

            <div className="p-3 bg-white/5 rounded-lg border border-white/10">
              <p className="text-white font-semibold mb-2">Kết quả huấn luyện</p>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-white/70">Accuracy:</span>
                  <span className="text-white font-bold">Recall:</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/70">Precision:</span>
                  <span className="text-white font-bold">F1 - Score:</span>
                </div>
              </div>
            </div>

            <button className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors">
              Bắt đầu huấn luyện
            </button>

            <div className="p-3 bg-white/5 rounded-lg border border-white/10">
              <p className="text-white font-semibold mb-2">Tiến độ huấn luyện</p>
              <div className="w-full bg-white/10 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{width: '70%'}}></div>
              </div>
              <p className="text-white/70 text-xs mt-1">70%</p>
            </div>
          </div>
        </div>

        {/* Right: Kết quả dự đoán */}
        <div className="lg:col-span-5 bg-[#1E3A5F]/50 backdrop-blur-md border border-white/10 rounded-xl p-4">
          <h3 className="text-white font-semibold mb-4">Kết quả dự đoán</h3>
          
          <div className="space-y-3">
            <div className="flex gap-2">
              <button className="px-3 py-1 bg-white/10 text-white/70 rounded text-sm hover:bg-white/20">
                <Search className="w-4 h-4 inline mr-1" />
              </button>
              <button className="px-3 py-1 bg-white/10 text-white/70 rounded text-sm hover:bg-white/20">
                <Download className="w-4 h-4 inline mr-1" />
              </button>
              <button className="px-3 py-1 bg-white/10 text-white/70 rounded text-sm hover:bg-white/20">
                <Upload className="w-4 h-4 inline mr-1" />
              </button>
            </div>

            <div className="h-96 bg-white/5 rounded-lg border border-white/10 flex items-center justify-center">
              <div className="text-center">
                <Activity className="w-16 h-16 text-white/30 mx-auto mb-2" />
                <p className="text-white/50">Prediction results will appear here</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
