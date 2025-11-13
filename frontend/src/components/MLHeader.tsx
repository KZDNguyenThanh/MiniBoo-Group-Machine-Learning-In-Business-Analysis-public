"use client";

import { useState, useEffect, useRef, useContext } from "react";
import { useRouter } from "next/navigation";
import { Activity, Table, User, LogOut, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthContext } from "@/lib/AuthContext";
import { employeeApi } from "@/services/api";
import { motion, AnimatePresence } from "framer-motion";

export default function MLHeader() {
  const router = useRouter();
  const { user, logout } = useContext(AuthContext);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [dataModalOpen, setDataModalOpen] = useState(false);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  // fetch emps data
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
    <>
      <header className="w-full h-16 bg-white/10 border-b border-white/10 backdrop-blur-lg flex items-center justify-between px-6 shadow-sm relative z-50">
        {/* === LEFT SIDE === */}
        <div className="flex items-center gap-3">
          {/* === Title === */}
          <div className="flex items-center gap-2">
            <Activity size={20} className="text-white" />
            <h1 className="text-xl font-bold text-white">Thống kê nhân sự</h1>
          </div>
        </div>

        {/* === RIGHT SIDE === */}
        <div className="flex items-center gap-3">
          <Button
            onClick={() => setDataModalOpen(true)}
            variant="ghost"
            className="bg-white/10 hover:bg-white/15 text-white flex items-center gap-2 h-9 px-4 rounded-lg border border-white/20"
          >
            <Table size={16} />
            <span className="font-medium">Chi tiết dữ liệu</span>
          </Button>

          <div className="relative" ref={userMenuRef}>
            <Button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              variant="ghost"
              className="bg-white/10 hover:bg-white/15 text-white flex items-center gap-3 h-9 px-4 rounded-lg border border-white/20"
            >
              <span className="font-medium">{user?.fullname || "User"}</span>
              <User size={16} />
            </Button>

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
                            <th className="text-left text-white font-semibold p-3 min-w-[110px] whitespace-nowrap">MonthlyRate</th>
                            <th className="text-left text-white font-semibold p-3 min-w-[180px] whitespace-nowrap">NumCompaniesWorked</th>
                            <th className="text-left text-white font-semibold p-3 min-w-[100px] whitespace-nowrap">Over18</th>
                            <th className="text-left text-white font-semibold p-3 min-w-[120px] whitespace-nowrap">OverTime</th>
                            <th className="text-left text-white font-semibold p-3 min-w-[160px] whitespace-nowrap">PercentSalaryHike</th>
                            <th className="text-left text-white font-semibold p-3 min-w-[180px] whitespace-nowrap">PerformanceRating</th>
                            <th className="text-left text-white font-semibold p-3 min-w-[200px] whitespace-nowrap">RelationshipSatisfaction</th>
                            <th className="text-left text-white font-semibold p-3 min-w-[120px] whitespace-nowrap">StandardHours</th>
                            <th className="text-left text-white font-semibold p-3 min-w-[160px] whitespace-nowrap">StockOptionLevel</th>
                            <th className="text-left text-white font-semibold p-3 min-w-[180px] whitespace-nowrap">TotalWorkingYears</th>
                            <th className="text-left text-white font-semibold p-3 min-w-[180px] whitespace-nowrap">TrainingTimesLastYear</th>
                            <th className="text-left text-white font-semibold p-3 min-w-[160px] whitespace-nowrap">WorkLifeBalance</th>
                            <th className="text-left text-white font-semibold p-3 min-w-[180px] whitespace-nowrap">YearsAtCompany</th>
                            <th className="text-left text-white font-semibold p-3 min-w-[180px] whitespace-nowrap">YearsInCurrentRole</th>
                            <th className="text-left text-white font-semibold p-3 min-w-[200px] whitespace-nowrap">YearsSinceLastPromotion</th>
                            <th className="text-left text-white font-semibold p-3 min-w-[200px] whitespace-nowrap">YearsWithCurrManager</th>
                          </tr>
                        </thead>
                        <tbody>
                          {employees.map((emp, idx) => (
                            <tr key={idx} className="border-b border-white/5 hover:bg-white/5">
                              <td className="p-3 text-white/80">{emp.Attrition}</td>
                              <td className="p-3 text-white/80">{emp.BusinessTravel}</td>
                              <td className="p-3 text-white/80">{emp.DailyRate}</td>
                              <td className="p-3 text-white/80">{emp.Department}</td>
                              <td className="p-3 text-white/80">{emp.DistanceFromHome}</td>
                              <td className="p-3 text-white/80">{emp.Education}</td>
                              <td className="p-3 text-white/80">{emp.EducationField}</td>
                              <td className="p-3 text-white/80">{emp.EmployeeCount}</td>
                              <td className="p-3 text-white/80">{emp.EmployeeNumber}</td>
                              <td className="p-3 text-white/80">{emp.EnvironmentSatisfaction}</td>
                              <td className="p-3 text-white/80">{emp.Gender}</td>
                              <td className="p-3 text-white/80">{emp.HourlyRate}</td>
                              <td className="p-3 text-white/80">{emp.JobInvolvement}</td>
                              <td className="p-3 text-white/80">{emp.JobLevel}</td>
                              <td className="p-3 text-white/80">{emp.JobRole}</td>
                              <td className="p-3 text-white/80">{emp.JobSatisfaction}</td>
                              <td className="p-3 text-white/80">{emp.MaritalStatus}</td>
                              <td className="p-3 text-white/80">{emp.MonthlyIncome}</td>
                              <td className="p-3 text-white/80">{emp.MonthlyRate}</td>
                              <td className="p-3 text-white/80">{emp.NumCompaniesWorked}</td>
                              <td className="p-3 text-white/80">{emp.Over18}</td>
                              <td className="p-3 text-white/80">{emp.OverTime}</td>
                              <td className="p-3 text-white/80">{emp.PercentSalaryHike}</td>
                              <td className="p-3 text-white/80">{emp.PerformanceRating}</td>
                              <td className="p-3 text-white/80">{emp.RelationshipSatisfaction}</td>
                              <td className="p-3 text-white/80">{emp.StandardHours}</td>
                              <td className="p-3 text-white/80">{emp.StockOptionLevel}</td>
                              <td className="p-3 text-white/80">{emp.TotalWorkingYears}</td>
                              <td className="p-3 text-white/80">{emp.TrainingTimesLastYear}</td>
                              <td className="p-3 text-white/80">{emp.WorkLifeBalance}</td>
                              <td className="p-3 text-white/80">{emp.YearsAtCompany}</td>
                              <td className="p-3 text-white/80">{emp.YearsInCurrentRole}</td>
                              <td className="p-3 text-white/80">{emp.YearsSinceLastPromotion}</td>
                              <td className="p-3 text-white/80">{emp.YearsWithCurrManager}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
