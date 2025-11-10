"use client";

import { useState, useEffect, useContext, useRef } from "react";
import { useRouter } from "next/navigation";
import { AuthContext } from "../../lib/AuthContext";
import { employeeApi } from "../../services/api";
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
  Table,
} from "lucide-react";

export default function StatsPage() {
  const router = useRouter();
  const { user, logout } = useContext(AuthContext);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<"statistics" | "ml">("statistics");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [dataModalOpen, setDataModalOpen] = useState(false);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  // Fetch employees data when modal opens
  useEffect(() => {
    const fetchEmployees = async () => {
      if (dataModalOpen) {
        setLoading(true);
        try {
          const response = await employeeApi.getAll(0, 1500);
          const data = Array.isArray(response.data) ? response.data : [];
          setEmployees(data);
        } catch (error) {
          console.error("Error fetching employees:", error);
        } finally {
          setLoading(false);
        }
      }
    };

    fetchEmployees();
  }, [dataModalOpen]);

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
                <span className="font-semibold">Machine Learning</span>
              </button>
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

          <div className="flex items-center gap-3">
            {activeTab === "statistics" && (
              <button
                onClick={() => setDataModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/15 rounded-lg transition-all border border-white/20"
              >
                <Table className="w-5 h-5 text-white" />
                <span className="text-white font-medium">Chi tiết dữ liệu</span>
              </button>
            )}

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
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 p-6 overflow-auto">
          {activeTab === "statistics" && <StatisticsContent />}
        </div>
      </div>

      {/* Data Detail Modal */}
      <AnimatePresence>
        {dataModalOpen && (
          <>
            {/* Modal Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDataModalOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[200]"
            />

            {/* Modal Content */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-4 md:inset-8 lg:inset-16 bg-[#0B2F5C]/95 backdrop-blur-md border border-white/20 rounded-xl shadow-2xl z-[201] flex flex-col"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-white/20">
                <div className="flex items-center gap-3">
                  <Table className="w-6 h-6 text-white" />
                  <h2 className="text-2xl font-bold text-white">Chi tiết dữ liệu nhân viên</h2>
                </div>
                <button
                  onClick={() => setDataModalOpen(false)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>

              {/* Modal Body - Scrollable Table */}
              <div className="flex-1 flex flex-col p-6 overflow-hidden">
                {loading ? (
                  <div className="flex items-center justify-center h-64">
                    <div className="text-white text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                      <p>Đang tải dữ liệu...</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 bg-white/5 rounded-lg border border-white/10 flex flex-col overflow-hidden">
                    {/* Table wrapper with vertical scroll */}
                    <div className="flex-1 overflow-y-auto overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="sticky top-0 bg-[#1E3A5F] z-10">
                          <tr className="border-b border-white/10">
                          <th className="text-left text-white font-semibold p-3 min-w-[100px] whitespace-nowrap">Attrition</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[140px] whitespace-nowrap">BusinessTravel</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[100px] whitespace-nowrap">DailyRate</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[120px] whitespace-nowrap">Department</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[160px] whitespace-nowrap">DistanceFromHome</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[100px] whitespace-nowrap">Education</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[150px] whitespace-nowrap">EducationField</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[140px] whitespace-nowrap">EmployeeCount</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[150px] whitespace-nowrap">EmployeeNumber</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[200px] whitespace-nowrap">EnvironmentSatisfaction</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[80px] whitespace-nowrap">Gender</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[100px] whitespace-nowrap">HourlyRate</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[140px] whitespace-nowrap">JobInvolvement</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[100px] whitespace-nowrap">JobLevel</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[120px] whitespace-nowrap">JobRole</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[140px] whitespace-nowrap">JobSatisfaction</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[130px] whitespace-nowrap">MaritalStatus</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[140px] whitespace-nowrap">MonthlyIncome</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[120px] whitespace-nowrap">MonthlyRate</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[180px] whitespace-nowrap">NumCompaniesWorked</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[80px] whitespace-nowrap">Over18</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[100px] whitespace-nowrap">OverTime</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[160px] whitespace-nowrap">PercentSalaryHike</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[170px] whitespace-nowrap">PerformanceRating</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[210px] whitespace-nowrap">RelationshipSatisfaction</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[140px] whitespace-nowrap">StandardHours</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[160px] whitespace-nowrap">StockOptionLevel</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[170px] whitespace-nowrap">TotalWorkingYears</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[200px] whitespace-nowrap">TrainingTimesLastYear</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[150px] whitespace-nowrap">WorkLifeBalance</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[160px] whitespace-nowrap">YearsAtCompany</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[180px] whitespace-nowrap">YearsInCurrentRole</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[210px] whitespace-nowrap">YearsSinceLastPromotion</th>
                          <th className="text-left text-white font-semibold p-3 min-w-[200px] whitespace-nowrap">YearsWithCurrManager</th>
                        </tr>
                      </thead>
                      <tbody className="text-white/80">
                        {employees.length > 0 ? (
                          employees.map((employee, idx) => (
                            <tr key={idx} className="border-b border-white/5 hover:bg-white/5">
                              <td className="p-3 whitespace-nowrap">{employee.attrition || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.business_travel || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.daily_rate || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.department || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.distance_from_home || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.education || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.education_field || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.employee_count || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.employee_number || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.environment_satisfaction || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.gender || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.hourly_rate || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.job_involvement || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.job_level || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.job_role || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.job_satisfaction || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.marital_status || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.monthly_income || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.monthly_rate || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.num_companies_worked || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.over18 || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.over_time || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.percent_salary_hike || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.performance_rating || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.relationship_satisfaction || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.standard_hours || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.stock_option_level || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.total_working_years || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.training_times_last_year || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.work_life_balance || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.years_at_company || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.years_in_current_role || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.years_since_last_promotion || '-'}</td>
                              <td className="p-3 whitespace-nowrap">{employee.years_with_curr_manager || '-'}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={34} className="p-8 text-center text-white/50">
                              Không có dữ liệu
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-white/20 flex justify-between items-center">
                <p className="text-white/70 text-sm">
                  {employees.length > 0 
                    ? `Hiển thị ${employees.length} bản ghi từ database employees` 
                    : 'Hiển thị dữ liệu từ database employees'
                  }
                </p>
                <button
                  onClick={() => setDataModalOpen(false)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  Đóng
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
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
            <div className="flex items-center gap-2 px-3 py-2 bg-white/5 rounded-lg border border-white/10">
              <Search className="w-4 h-4 text-white/50" />
              <input 
                type="text" 
                placeholder="Tỷ lệ nghỉ việc chung"
                className="bg-transparent border-none outline-none text-white text-sm flex-1 placeholder:text-white/50"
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

