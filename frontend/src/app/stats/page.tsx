"use client";

import { useState, useEffect, useContext, useRef } from "react";
import { useRouter } from "next/navigation";
import { AuthContext } from "../../lib/AuthContext";
import { employeeApi } from "../../services/api";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  TrendingUp,
  Calendar,
  Heart,
  X,
  User,
  LogOut,
  Search,
  Filter,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Target,
  Table,
  Brain,
  DollarSign,
  Briefcase,
  MapPin,
} from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, ScatterChart, Scatter, ZAxis, LineChart, Line } from "recharts";

type ChartType = 
  | "attrition-overview" 
  | "correlation-matrix"
  | "age-gender-distribution"
  | "tenure-distribution"
  | "worklife-environment"
  | "promotion-lag-risk"
  | "age-satisfaction-risk"
  | "income-job-level"
  | "job-role-marital-heatmap"
  | "age-distance-heatmap";

export default function StatsPage() {
  const router = useRouter();
  const { user, logout } = useContext(AuthContext);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"statistics" | "ml">("statistics");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [dataModalOpen, setDataModalOpen] = useState(false);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedChart, setSelectedChart] = useState<ChartType>("attrition-overview");
  const [chartData, setChartData] = useState<any>(null);
  const [chartLoading, setChartLoading] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  // Fetch chart data based on selected chart type
  useEffect(() => {
    const fetchChartData = async () => {
      setChartLoading(true);
      try {
        const response = await employeeApi.getAll(0, 1500);
        const data = Array.isArray(response.data) ? response.data : [];
        
        // Process data based on chart type
        let processedData;
        switch (selectedChart) {
          case "attrition-overview":
            processedData = processAttritionOverview(data);
            break;
          case "correlation-matrix":
            processedData = processCorrelationMatrix(data);
            break;
          case "age-gender-distribution":
            processedData = processAgeGenderDistribution(data);
            break;
          case "tenure-distribution":
            processedData = processTenureDistribution(data);
            break;
          case "worklife-environment":
            processedData = processWorkLifeEnvironment(data);
            break;
          case "promotion-lag-risk":
            processedData = processPromotionLagRisk(data);
            break;
          case "age-satisfaction-risk":
            processedData = processAgeSatisfactionRisk(data);
            break;
          case "income-job-level":
            processedData = processIncomeJobLevel(data);
            break;
          case "job-role-marital-heatmap":
            processedData = processJobRoleMaritalHeatmap(data);
            break;
          case "age-distance-heatmap":
            processedData = processAgeDistanceHeatmap(data);
            break;
          default:
            processedData = null;
        }
        
        setChartData(processedData);
      } catch (error) {
        console.error("Error fetching chart data:", error);
      } finally {
        setChartLoading(false);
      }
    };

    fetchChartData();
  }, [selectedChart]);

  // Data processing functions
  const processAttritionOverview = (data: any[]) => {
    const attritionCount = data.filter(emp => emp.attrition === "Yes").length;
    const retentionCount = data.length - attritionCount;
    return [
      { name: "Nghỉ việc", value: attritionCount, color: "#D9534F" },
      { name: "Ở lại", value: retentionCount, color: "#5CB85C" }
    ];
  };

  const processCorrelationMatrix = (data: any[]) => {
    // Calculate correlation matrix for numeric fields
    const numericFields = [
      'age', 'daily_rate', 'distance_from_home', 'education', 
      'employee_count', 'environment_satisfaction', 'hourly_rate', 
      'job_involvement', 'job_level', 'job_satisfaction', 
      'monthly_income', 'monthly_rate', 'num_companies_worked',
      'percent_salary_hike', 'performance_rating', 'relationship_satisfaction',
      'stock_option_level', 'total_working_years', 'training_times_last_year',
      'work_life_balance', 'years_at_company', 'years_in_current_role',
      'years_since_last_promotion', 'years_with_curr_manager'
    ];
    
    const correlations: { [key: string]: { [key: string]: number } } = {};
    
    // Initialize correlation matrix
    numericFields.forEach(field1 => {
      correlations[field1] = {};
      numericFields.forEach(field2 => {
        if (field1 === field2) {
          correlations[field1][field2] = 1;
        } else {
          const corr = calculateCorrelation(data, field1, field2);
          correlations[field1][field2] = corr;
        }
      });
    });
    
    return { fields: numericFields, matrix: correlations };
  };

  const calculateCorrelation = (data: any[], field1: string, field2: string) => {
    const values1 = data.map(d => d[field1] || 0).filter(v => !isNaN(v));
    const values2 = data.map(d => d[field2] || 0).filter(v => !isNaN(v));
    
    if (values1.length !== values2.length || values1.length === 0) return 0;
    
    const mean1 = values1.reduce((a, b) => a + b, 0) / values1.length;
    const mean2 = values2.reduce((a, b) => a + b, 0) / values2.length;
    
    let numerator = 0;
    let denom1 = 0;
    let denom2 = 0;
    
    for (let i = 0; i < values1.length; i++) {
      const diff1 = values1[i] - mean1;
      const diff2 = values2[i] - mean2;
      numerator += diff1 * diff2;
      denom1 += diff1 * diff1;
      denom2 += diff2 * diff2;
    }
    
    if (denom1 === 0 || denom2 === 0) return 0;
    return numerator / Math.sqrt(denom1 * denom2);
  };

  const processAgeGenderDistribution = (data: any[]) => {
    const ageGroups = ['18-25', '26-35', '36-45', '46-55', '56+'];
    const result: any[] = [];
    
    ageGroups.forEach(group => {
      const [min, max] = group.split('-').map(v => v === '+' ? 100 : parseInt(v.replace('+', '')));
      
      const maleAttrition = data.filter(emp => 
        emp.gender === 'Male' && 
        emp.age >= min && 
        emp.age <= (max || 100) && 
        emp.attrition === 'Yes'
      ).length;
      
      const femaleAttrition = data.filter(emp => 
        emp.gender === 'Female' && 
        emp.age >= min && 
        emp.age <= (max || 100) && 
        emp.attrition === 'Yes'
      ).length;
      
      result.push({
        ageGroup: group,
        Male: maleAttrition,
        Female: femaleAttrition
      });
    });
    
    return result;
  };

  const processTenureDistribution = (data: any[]) => {
    const tenureGroups = Array.from({length: 20}, (_, i) => i);
    return tenureGroups.map(years => {
      const attrition = data.filter(emp => 
        Math.floor(emp.years_at_company) === years && emp.attrition === 'Yes'
      ).length;
      const staying = data.filter(emp => 
        Math.floor(emp.years_at_company) === years && emp.attrition === 'No'
      ).length;
      
      return {
        years,
        attrition,
        staying
      };
    }).filter(d => d.attrition + d.staying > 0);
  };

  const processWorkLifeEnvironment = (data: any[]) => {
    const result: any[] = [];
    
    // Group by WorkLifeBalance and calculate attrition rate for each EnvironmentSatisfaction level
    for (let wlb = 1; wlb <= 4; wlb++) {
      const row: any = {
        workLifeBalance: `WLB ${wlb}`,
      };
      
      for (let env = 1; env <= 4; env++) {
        const filtered = data.filter(emp => 
          emp.work_life_balance === wlb && 
          emp.environment_satisfaction === env
        );
        const attritionRate = filtered.length > 0
          ? (filtered.filter(emp => emp.attrition === 'Yes').length / filtered.length) * 100
          : 0;
        
        row[`Env ${env}`] = attritionRate;
      }
      
      result.push(row);
    }
    
    return result;
  };

  const processPromotionLagRisk = (data: any[]) => {
    const jobLevels = [1, 2, 3, 4, 5];
    const promotionGroups = ['0-1 Năm', '2-3 Năm', '4-5 Năm', '6+ Năm'];
    const matrix: any = {};
    
    jobLevels.forEach(jobLevel => {
      matrix[`Level ${jobLevel}`] = {};
      
      promotionGroups.forEach(group => {
        const [min, max] = group === '6+ Năm' ? [6, 100] : group.split('-').map(v => parseInt(v.split(' ')[0]));
        
        const filtered = data.filter(emp => 
          emp.job_level === jobLevel &&
          emp.years_since_last_promotion >= min &&
          emp.years_since_last_promotion <= max
        );
        
        const attritionRate = filtered.length > 0
          ? (filtered.filter(emp => emp.attrition === 'Yes').length / filtered.length) * 100
          : 0;
        
        matrix[`Level ${jobLevel}`][group] = attritionRate;
      });
    });
    
    return {
      jobLevels: jobLevels.map(l => `Level ${l}`),
      promotionGroups,
      matrix
    };
  };

  const processIncomeJobLevel = (data: any[]) => {
    // Group data by job level for box plot visualization
    const result: any[] = [];
    
    for (let level = 1; level <= 5; level++) {
      const levelData = data.filter(emp => emp.job_level === level);
      const attritionYes = levelData.filter(emp => emp.attrition === 'Yes');
      const attritionNo = levelData.filter(emp => emp.attrition === 'No');
      
      if (attritionYes.length > 0) {
        result.push({
          jobLevel: `Level ${level}`,
          attrition: 'Yes',
          incomes: attritionYes.map(emp => emp.monthly_income),
          avgIncome: attritionYes.reduce((sum, emp) => sum + emp.monthly_income, 0) / attritionYes.length,
          count: attritionYes.length
        });
      }
      
      if (attritionNo.length > 0) {
        result.push({
          jobLevel: `Level ${level}`,
          attrition: 'No',
          incomes: attritionNo.map(emp => emp.monthly_income),
          avgIncome: attritionNo.reduce((sum, emp) => sum + emp.monthly_income, 0) / attritionNo.length,
          count: attritionNo.length
        });
      }
    }
    
    return result;
  };

  const processJobRoleMaritalHeatmap = (data: any[]) => {
    const jobRoles = [...new Set(data.map(emp => emp.job_role))];
    const maritalStatuses = ['Single', 'Married', 'Divorced'];
    const matrix: any = {};
    
    jobRoles.forEach(role => {
      matrix[role] = {};
      maritalStatuses.forEach(status => {
        const filtered = data.filter(emp => 
          emp.job_role === role && 
          emp.marital_status === status
        );
        
        const attritionRate = filtered.length > 0
          ? (filtered.filter(emp => emp.attrition === 'Yes').length / filtered.length) * 100
          : 0;
        
        matrix[role][status] = attritionRate;
      });
    });
    
    return {
      jobRoles,
      maritalStatuses,
      matrix
    };
  };

  const processAgeDistanceHeatmap = (data: any[]) => {
    const ageGroups = ['18-24', '25-34', '35-44', '45+'];
    const distanceGroups = ['1-9 (Gần)', '10-19 (TB)', '20-29 (Xa)'];
    const matrix: any = {};
    
    ageGroups.forEach(ageGroup => {
      const [minAge, maxAge] = ageGroup.includes('+') 
        ? [45, 100] 
        : ageGroup.split('-').map(v => parseInt(v));
      
      matrix[ageGroup] = {};
      
      distanceGroups.forEach(distGroup => {
        let minDist, maxDist;
        if (distGroup.includes('1-9')) {
          [minDist, maxDist] = [1, 9];
        } else if (distGroup.includes('10-19')) {
          [minDist, maxDist] = [10, 19];
        } else {
          [minDist, maxDist] = [20, 29];
        }
        
        const filtered = data.filter(emp => 
          emp.age >= minAge && 
          emp.age <= maxAge &&
          emp.distance_from_home >= minDist &&
          emp.distance_from_home <= maxDist
        );
        
        const attritionRate = filtered.length > 0
          ? (filtered.filter(emp => emp.attrition === 'Yes').length / filtered.length) * 100
          : 0;
        
        matrix[ageGroup][distGroup] = attritionRate;
      });
    });
    
    return {
      ageGroups,
      distanceGroups,
      matrix
    };
  };

  const processAgeSatisfactionRisk = (data: any[]) => {
    const ageGroups = ['18-25', '26-35', '36-45', '46+'];
    const satisfactionLevels = ['Satisfaction 1', 'Satisfaction 2', 'Satisfaction 3', 'Satisfaction 4'];
    const matrix: any = {};
    
    ageGroups.forEach(group => {
      const [min, max] = group.includes('+') ? [46, 100] : group.split('-').map(v => parseInt(v));
      matrix[group] = {};
      
      for (let satisfaction = 1; satisfaction <= 4; satisfaction++) {
        const filtered = data.filter(emp => 
          emp.age >= min && 
          emp.age <= max &&
          emp.job_satisfaction === satisfaction
        );
        
        const attritionRate = filtered.length > 0
          ? (filtered.filter(emp => emp.attrition === 'Yes').length / filtered.length) * 100
          : 0;
        
        matrix[group][`Satisfaction ${satisfaction}`] = attritionRate;
      }
    });
    
    return {
      ageGroups,
      satisfactionLevels,
      matrix
    };
  };

  // fetch emps when modal opens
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
          {/* Left: Title */}
          <div className="flex items-center gap-4">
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
          {activeTab === "statistics" && (
            <StatisticsContent 
              selectedChart={selectedChart}
              setSelectedChart={setSelectedChart}
              chartData={chartData}
              chartLoading={chartLoading}
            />
          )}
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
function StatisticsContent({ 
  selectedChart, 
  setSelectedChart, 
  chartData, 
  chartLoading 
}: { 
  selectedChart: ChartType;
  setSelectedChart: (chart: ChartType) => void;
  chartData: any;
  chartLoading: boolean;
}) {
  const chartOptions = [
    { id: "attrition-overview" as ChartType, icon: Users, label: "Tổng số lượng và tỉ lệ nghỉ việc" },
    { id: "correlation-matrix" as ChartType, icon: BarChart3, label: "Ma trận tương quan các biến số" },
    { id: "age-gender-distribution" as ChartType, icon: Activity, label: "Phân phối Độ tuổi theo Nghỉ việc, chia theo Giới tính" },
    { id: "tenure-distribution" as ChartType, icon: Calendar, label: "Phân phối Thâm niên tại Công ty" },
    { id: "worklife-environment" as ChartType, icon: Heart, label: "Tỉ lệ Nghỉ việc theo Cân bằng Cuộc sống & Môi trường" },
    { id: "promotion-lag-risk" as ChartType, icon: TrendingUp, label: "Rủi ro Nghỉ việc theo Cấp bậc và Độ trễ Thăng chức" },
    { id: "age-satisfaction-risk" as ChartType, icon: Target, label: "Rủi ro Nghỉ việc theo Nhóm tuổi và Hài lòng công việc" },
    { id: "income-job-level" as ChartType, icon: DollarSign, label: "Phân phối Thu nhập theo Nghỉ việc & Cấp bậc" },
    { id: "job-role-marital-heatmap" as ChartType, icon: Briefcase, label: "Tỉ lệ Nghỉ việc theo Vai trò & Tình trạng Hôn nhân" },
    { id: "age-distance-heatmap" as ChartType, icon: MapPin, label: "Tỉ lệ Nghỉ việc theo Tuổi và Khoảng cách Đi làm" },
  ];

  const renderChart = () => {
    if (chartLoading) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-white/50">Đang tải dữ liệu...</div>
        </div>
      );
    }

    if (!chartData) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-white/50">Không có dữ liệu</div>
        </div>
      );
    }

    switch (selectedChart) {
      case "attrition-overview":
        if (!Array.isArray(chartData)) {
          return <div className="flex items-center justify-center h-full text-white/50">Dữ liệu không hợp lệ</div>;
        }
        return (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={150}
                label
              >
                {chartData.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        );

      case "age-gender-distribution":
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
              <XAxis dataKey="ageGroup" stroke="#fff" />
              <YAxis stroke="#fff" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1E3A5F', border: '1px solid #fff3' }}
                labelStyle={{ color: '#fff' }}
              />
              <Legend />
              <Bar dataKey="Male" fill="#1f77b4" name="Nam" />
              <Bar dataKey="Female" fill="#ff7f0e" name="Nữ" />
            </BarChart>
          </ResponsiveContainer>
        );

      case "tenure-distribution":
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
              <XAxis dataKey="years" stroke="#fff" label={{ value: 'Số năm', position: 'insideBottom', offset: -5, fill: '#fff' }} />
              <YAxis stroke="#fff" label={{ value: 'Số lượng', angle: -90, position: 'insideLeft', fill: '#fff' }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1E3A5F', border: '1px solid #fff3' }}
                labelStyle={{ color: '#fff' }}
              />
              <Legend />
              <Line type="monotone" dataKey="attrition" stroke="#D9534F" name="Nghỉ việc" strokeWidth={2} />
              <Line type="monotone" dataKey="staying" stroke="#5CB85C" name="Ở lại" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        );

      case "worklife-environment":
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
              <XAxis 
                dataKey="workLifeBalance" 
                stroke="#fff" 
                label={{ value: 'Work-Life Balance', position: 'insideBottom', offset: -5, fill: '#fff' }}
              />
              <YAxis 
                stroke="#fff" 
                label={{ value: 'Tỉ lệ nghỉ việc (%)', angle: -90, position: 'insideLeft', fill: '#fff' }}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1E3A5F', border: '1px solid #fff3' }}
                labelStyle={{ color: '#fff' }}
                formatter={(value: any) => `${value.toFixed(1)}%`}
              />
              <Legend />
              <Bar dataKey="Env 1" fill="#e74c3c" name="Môi trường 1 (Thấp)" />
              <Bar dataKey="Env 2" fill="#f39c12" name="Môi trường 2" />
              <Bar dataKey="Env 3" fill="#3498db" name="Môi trường 3" />
              <Bar dataKey="Env 4" fill="#2ecc71" name="Môi trường 4 (Cao)" />
            </BarChart>
          </ResponsiveContainer>
        );

      case "promotion-lag-risk":
        if (!chartData || !chartData.jobLevels || !chartData.matrix) {
          return <div className="text-white/50">Không có dữ liệu</div>;
        }
        
        const { jobLevels, promotionGroups, matrix: promotionMatrix } = chartData;
        const getAttritionColor = (value: number) => {
          if (value >= 40) return 'bg-red-700';
          if (value >= 30) return 'bg-red-600';
          if (value >= 20) return 'bg-orange-500';
          if (value >= 10) return 'bg-yellow-500';
          return 'bg-green-500';
        };
        
        return (
          <div className="overflow-auto h-full">
            <div className="p-4">
              <h4 className="text-white font-semibold mb-4">Rủi ro Nghỉ việc theo Cấp bậc và Độ trễ Thăng chức</h4>
              <div className="inline-block">
                <table className="border-collapse">
                  <thead>
                    <tr>
                      <th className="border border-white/30 p-2 bg-gray-700/70 text-white text-sm font-semibold">Job Level</th>
                      {promotionGroups.map((group: string, idx: number) => (
                        <th 
                          key={idx} 
                          className="border border-white/30 p-2 bg-gray-700/70 text-white text-sm font-semibold"
                        >
                          {group}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {jobLevels.map((level: string, i: number) => (
                      <tr key={i}>
                        <td className="border border-white/30 p-2 bg-gray-700/50 text-white text-sm font-medium">
                          {level}
                        </td>
                        {promotionGroups.map((group: string, j: number) => {
                          const value = promotionMatrix[level]?.[group] || 0;
                          const colorClass = getAttritionColor(value);
                          
                          return (
                            <td 
                              key={j} 
                              className={`border border-white/30 text-center ${colorClass}`}
                              title={`${level} × ${group}: ${value.toFixed(3)}%`}
                              style={{ minWidth: '80px', padding: '16px' }}
                            >
                              <span className="text-white font-semibold text-sm">{value.toFixed(1)}%</span>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-4 flex gap-4 text-xs text-white/80">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-500 border border-white/30"></div>
                    <span>&lt; 10% (Thấp)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-500 border border-white/30"></div>
                    <span>10-20%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-orange-500 border border-white/30"></div>
                    <span>20-30%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-600 border border-white/30"></div>
                    <span>30-40%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-700 border border-white/30"></div>
                    <span>&gt;= 40% (Rất cao)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "age-satisfaction-risk":
        if (!chartData || !chartData.ageGroups || !chartData.matrix) {
          return <div className="text-white/50">Không có dữ liệu</div>;
        }
        
        const { ageGroups: ageGroupsList, satisfactionLevels, matrix: satisfactionMatrix } = chartData;
        const getRiskColor = (value: number) => {
          if (value >= 40) return 'bg-red-700';
          if (value >= 30) return 'bg-red-600';
          if (value >= 20) return 'bg-orange-500';
          if (value >= 10) return 'bg-yellow-500';
          return 'bg-green-500';
        };
        
        return (
          <div className="overflow-auto h-full">
            <div className="p-4">
              <h4 className="text-white font-semibold mb-4">Rủi ro Nghỉ việc theo Nhóm tuổi và Mức độ Hài lòng Công việc</h4>
              <div className="inline-block">
                <table className="border-collapse">
                  <thead>
                    <tr>
                      <th className="border border-white/30 p-2 bg-gray-700/70 text-white text-sm font-semibold">Nhóm tuổi</th>
                      {satisfactionLevels.map((level: string, idx: number) => (
                        <th 
                          key={idx} 
                          className="border border-white/30 p-2 bg-gray-700/70 text-white text-sm font-semibold"
                        >
                          {level}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ageGroupsList.map((group: string, i: number) => (
                      <tr key={i}>
                        <td className="border border-white/30 p-2 bg-gray-700/50 text-white text-sm font-medium">
                          {group}
                        </td>
                        {satisfactionLevels.map((level: string, j: number) => {
                          const value = satisfactionMatrix[group]?.[level] || 0;
                          const colorClass = getRiskColor(value);
                          
                          return (
                            <td 
                              key={j} 
                              className={`border border-white/30 text-center ${colorClass}`}
                              title={`${group} × ${level}: ${value.toFixed(3)}%`}
                              style={{ minWidth: '100px', padding: '16px' }}
                            >
                              <span className="text-white font-semibold text-sm">{value.toFixed(1)}%</span>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-4 flex gap-4 text-xs text-white/80">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-500 border border-white/30"></div>
                    <span>&lt; 10% (Thấp)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-500 border border-white/30"></div>
                    <span>10-20%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-orange-500 border border-white/30"></div>
                    <span>20-30%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-600 border border-white/30"></div>
                    <span>30-40%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-700 border border-white/30"></div>
                    <span>&gt;= 40% (Rất cao)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "correlation-matrix":
        if (!chartData || !chartData.fields || !chartData.matrix) {
          return <div className="text-white/50">Không có dữ liệu</div>;
        }
        
        const { fields, matrix } = chartData;
        const getCorrelationColor = (value: number) => {
          if (value >= 0.7) return 'bg-red-600';
          if (value >= 0.5) return 'bg-orange-500';
          if (value >= 0.3) return 'bg-yellow-500';
          if (value >= 0) return 'bg-blue-300';
          if (value >= -0.3) return 'bg-blue-400';
          if (value >= -0.5) return 'bg-blue-600';
          if (value >= -0.7) return 'bg-purple-600';
          return 'bg-purple-800';
        };
        
        return (
          <div className="overflow-auto h-full">
            <div className="p-4">
              <h4 className="text-white font-semibold mb-4">Ma trận Tương quan giữa TẤT CẢ các Biến số</h4>
              <div className="inline-block min-w-full">
                <table className="border-collapse">
                  <thead>
                    <tr>
                      <th className="border border-white/20 p-1 bg-gray-700/50"></th>
                      {fields.map((field: string, idx: number) => (
                        <th 
                          key={idx} 
                          className="border border-white/20 p-1 bg-gray-700/50 text-white text-[9px] writing-mode-vertical"
                          style={{ 
                            writingMode: 'vertical-rl',
                            textOrientation: 'mixed',
                            minWidth: '30px',
                            maxWidth: '30px'
                          }}
                        >
                          {field.replace(/_/g, ' ')}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {fields.map((field1: string, i: number) => (
                      <tr key={i}>
                        <td className="border border-white/20 p-1 bg-gray-700/50 text-white text-[9px] font-medium whitespace-nowrap">
                          {field1.replace(/_/g, ' ')}
                        </td>
                        {fields.map((field2: string, j: number) => {
                          // Only show lower triangle (including diagonal)
                          if (j > i) {
                            return <td key={j} className="border border-white/20 bg-gray-800/50"></td>;
                          }
                          
                          const value = matrix[field1]?.[field2] || 0;
                          const colorClass = getCorrelationColor(value);
                          
                          return (
                            <td 
                              key={j}
                              className={`border border-white/20 p-1 text-center ${colorClass}`}
                              style={{ minWidth: '30px', maxWidth: '30px' }}
                              title={`${field1} × ${field2}: ${value.toFixed(3)}`}
                            >
                              <span className="text-[8px] text-white font-bold">
                                {value.toFixed(2)}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-white/70">
                <span>Mức độ tương quan:</span>
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 bg-purple-800"></div>
                  <span>&lt; -0.7</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 bg-blue-600"></div>
                  <span>-0.5 đến -0.7</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 bg-blue-300"></div>
                  <span>0 đến 0.3</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 bg-yellow-500"></div>
                  <span>0.3 đến 0.5</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 bg-red-600"></div>
                  <span>&gt; 0.7</span>
                </div>
              </div>
            </div>
          </div>
        );

      case "income-job-level":
        if (!Array.isArray(chartData)) {
          return <div className="flex items-center justify-center h-full text-white/50">Không có dữ liệu</div>;
        }
        
        // Group data for visualization
        const jobLevelGroups: any = {};
        chartData.forEach(item => {
          if (!jobLevelGroups[item.jobLevel]) {
            jobLevelGroups[item.jobLevel] = { yes: [], no: [] };
          }
          if (item.attrition === 'Yes') {
            jobLevelGroups[item.jobLevel].yes.push(item.avgIncome);
          } else {
            jobLevelGroups[item.jobLevel].no.push(item.avgIncome);
          }
        });
        
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
              <XAxis dataKey="jobLevel" stroke="#fff" />
              <YAxis stroke="#fff" label={{ value: 'Thu nhập trung bình', angle: -90, position: 'insideLeft', fill: '#fff' }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1E3A5F', border: '1px solid #fff3' }}
                labelStyle={{ color: '#fff' }}
                formatter={(value: any) => `$${value.toFixed(0)}`}
              />
              <Legend />
              <Bar dataKey="avgIncome" fill="#8884d8" name="Thu nhập TB" />
            </BarChart>
          </ResponsiveContainer>
        );

      case "job-role-marital-heatmap":
        if (!chartData || !chartData.jobRoles || !chartData.matrix) {
          return <div className="text-white/50">Không có dữ liệu</div>;
        }
        
        const { jobRoles, maritalStatuses, matrix: roleMaritalMatrix } = chartData;
        const getRoleMaritalColor = (value: number) => {
          if (value >= 40) return 'bg-red-700';
          if (value >= 30) return 'bg-red-600';
          if (value >= 20) return 'bg-orange-500';
          if (value >= 10) return 'bg-yellow-500';
          return 'bg-green-500';
        };
        
        return (
          <div className="overflow-auto h-full">
            <div className="p-4">
              <h4 className="text-white font-semibold mb-4">Tỉ lệ Nghỉ việc theo Vai trò & Tình trạng Hôn nhân</h4>
              <div className="inline-block">
                <table className="border-collapse">
                  <thead>
                    <tr>
                      <th className="border border-white/30 p-2 bg-gray-700/70 text-white text-sm font-semibold">Vai trò</th>
                      {maritalStatuses.map((status: string, idx: number) => (
                        <th 
                          key={idx} 
                          className="border border-white/30 p-2 bg-gray-700/70 text-white text-sm font-semibold"
                        >
                          {status}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {jobRoles.map((role: string, i: number) => (
                      <tr key={i}>
                        <td className="border border-white/30 p-2 bg-gray-700/50 text-white text-sm font-medium whitespace-nowrap">
                          {role}
                        </td>
                        {maritalStatuses.map((status: string, j: number) => {
                          const value = roleMaritalMatrix[role]?.[status] || 0;
                          const colorClass = getRoleMaritalColor(value);
                          
                          return (
                            <td 
                              key={j} 
                              className={`border border-white/30 text-center ${colorClass}`}
                              title={`${role} × ${status}: ${value.toFixed(2)}%`}
                              style={{ minWidth: '100px', padding: '16px' }}
                            >
                              <span className="text-white font-semibold text-sm">{value.toFixed(1)}%</span>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-4 flex gap-4 text-xs text-white/80">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-500 border border-white/30"></div>
                    <span>&lt; 10%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-500 border border-white/30"></div>
                    <span>10-20%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-orange-500 border border-white/30"></div>
                    <span>20-30%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-600 border border-white/30"></div>
                    <span>30-40%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-700 border border-white/30"></div>
                    <span>&gt;= 40%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "age-distance-heatmap":
        if (!chartData || !chartData.ageGroups || !chartData.matrix) {
          return <div className="text-white/50">Không có dữ liệu</div>;
        }
        
        const { ageGroups: ageGroupList, distanceGroups, matrix: ageDistMatrix } = chartData;
        const getAgeDistColor = (value: number) => {
          if (value >= 40) return 'bg-red-700';
          if (value >= 30) return 'bg-red-600';
          if (value >= 20) return 'bg-orange-500';
          if (value >= 10) return 'bg-yellow-500';
          return 'bg-green-500';
        };
        
        return (
          <div className="overflow-auto h-full">
            <div className="p-4">
              <h4 className="text-white font-semibold mb-4">Tỉ lệ Nghỉ việc theo Tuổi và Khoảng cách Đi làm</h4>
              <div className="inline-block">
                <table className="border-collapse">
                  <thead>
                    <tr>
                      <th className="border border-white/30 p-2 bg-gray-700/70 text-white text-sm font-semibold">Nhóm tuổi</th>
                      {distanceGroups.map((group: string, idx: number) => (
                        <th 
                          key={idx} 
                          className="border border-white/30 p-2 bg-gray-700/70 text-white text-sm font-semibold"
                        >
                          {group}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ageGroupList.map((ageGroup: string, i: number) => (
                      <tr key={i}>
                        <td className="border border-white/30 p-2 bg-gray-700/50 text-white text-sm font-medium">
                          {ageGroup}
                        </td>
                        {distanceGroups.map((distGroup: string, j: number) => {
                          const value = ageDistMatrix[ageGroup]?.[distGroup] || 0;
                          const colorClass = getAgeDistColor(value);
                          
                          return (
                            <td 
                              key={j} 
                              className={`border border-white/30 text-center ${colorClass}`}
                              title={`${ageGroup} × ${distGroup}: ${value.toFixed(2)}%`}
                              style={{ minWidth: '120px', padding: '16px' }}
                            >
                              <span className="text-white font-semibold text-sm">{value.toFixed(1)}%</span>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-4 flex gap-4 text-xs text-white/80">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-500 border border-white/30"></div>
                    <span>&lt; 10%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-500 border border-white/30"></div>
                    <span>10-20%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-orange-500 border border-white/30"></div>
                    <span>20-30%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-600 border border-white/30"></div>
                    <span>30-40%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-red-700 border border-white/30"></div>
                    <span>&gt;= 40%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return <div className="text-white/50">Chọn một chức năng để xem biểu đồ</div>;
    }
  };

  const getChartTitle = () => {
    const option = chartOptions.find(opt => opt.id === selectedChart);
    return option?.label || "Biểu đồ thống kê";
  };
  
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Chức năng thống kê */}
        <div className="lg:col-span-3 bg-[#1E3A5F]/50 backdrop-blur-md border border-white/10 rounded-xl p-4 min-h-[700px]">
          <div className="mb-4">
            <h3 className="text-white font-semibold mb-2">
              Chức năng thống kê
            </h3>
          </div>

          <div className="space-y-1">
            {chartOptions.map((item) => (
              <button
                key={item.id}
                onClick={() => setSelectedChart(item.id)}
                className={`w-full px-3 py-2.5 rounded-lg transition-colors text-sm text-left ${
                  selectedChart === item.id
                    ? 'bg-blue-500 text-white'
                    : 'text-white/80 hover:bg-white/10'
                }`}
              >
                <span className="flex-1">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Chart - expanded to full width */}
        <div className="lg:col-span-9 bg-[#1E3A5F]/50 backdrop-blur-md border border-white/10 rounded-xl p-4 min-h-[700px]">
          <h3 className="text-white font-semibold mb-4">{getChartTitle()}</h3>
          <div className={`${selectedChart === 'correlation-matrix' ? 'h-[1000px]' : 'h-[650px]'} bg-white/5 rounded-lg border border-white/10 p-4`}>
            {renderChart()}
          </div>
        </div>
      </div>
    </div>
  );
}


