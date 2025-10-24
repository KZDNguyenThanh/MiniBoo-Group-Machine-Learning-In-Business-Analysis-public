"use client";

import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { employeeApi } from "@/services/api";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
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
  Cpu,
} from "lucide-react";

type StatFunction = 
  | "attrition"
  | "department"
  | "gender"
  | "age"
  | "salary"
  | "jobRole"
  | "education"
  | "tenure"
  | "workLifeBalance";

const COLORS = [
  "#3b82f6",
  "#ef4444",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
  "#84cc16",
];

export default function StatsPage() {
  const [activeFunction, setActiveFunction] = useState<StatFunction>("attrition");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);
  const [listData, setListData] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [viewMode, setViewMode] = useState<"overview" | "detail">("overview"); // New state
  const [detailData, setDetailData] = useState<any[]>([]); // New state for raw employee data

  // Fetch total count
  useEffect(() => {
    employeeApi.getCount().then((res) => setTotalCount(res.data.total));
  }, []);

  // Load data based on selected function
  useEffect(() => {
    loadData(activeFunction);
  }, [activeFunction]);

  const loadData = async (func: StatFunction) => {
    setLoading(true);
    setData(null); // Reset data
    setListData([]); // Reset list
    
    try {
      switch (func) {
        case "attrition":
          const attritionRes = await employeeApi.getAttritionStats();
          const attritionData = attritionRes.data as any;
          setData(attritionData);
          setListData([
            { label: "Nghỉ việc", value: attritionData.attrition_count, color: "#ef4444" },
            { label: "Không nghỉ việc", value: attritionData.retention_count, color: "#3b82f6" },
          ]);
          break;

        case "department":
          const deptRes = await employeeApi.getDepartmentStats();
          setData(deptRes.data as any);
          setListData(deptRes.data as any);
          break;

        case "gender":
          const genderRes = await employeeApi.getGenderStats();
          setData(genderRes.data as any);
          setListData(genderRes.data as any);
          break;

        case "age":
          const ageRes = await employeeApi.getAgeGroupStats();
          setData(ageRes.data as any);
          setListData(ageRes.data as any);
          break;

        case "salary":
          const salaryRes = await employeeApi.getSalaryStats();
          const salaryData = salaryRes.data as any;
          setData(salaryData);
          setListData([
            { label: "Lương thấp nhất", value: salaryData.min_income },
            { label: "Lương cao nhất", value: salaryData.max_income },
            { label: "Lương trung bình", value: Math.round(salaryData.avg_income) },
            { label: "Lương trung vị", value: salaryData.median_income },
          ]);
          break;

        case "jobRole":
          const jobRes = await employeeApi.getJobRoleStats();
          setData(jobRes.data as any);
          setListData(jobRes.data as any);
          break;

        case "education":
          const eduRes = await employeeApi.getEducationFieldStats();
          setData(eduRes.data as any);
          setListData(eduRes.data as any);
          break;

        case "tenure":
          const tenureRes = await employeeApi.getTenureStats();
          setData(tenureRes.data as any);
          setListData(tenureRes.data as any);
          break;

        case "workLifeBalance":
          const wlbRes = await employeeApi.getWorkLifeBalanceStats();
          setData(wlbRes.data as any);
          setListData(wlbRes.data as any);
          break;
      }
    } catch (error) {
      console.error("Error loading data:", error);
      setData(null);
      setListData([]);
    } finally {
      setLoading(false);
    }
  };

  const renderChart = () => {
    if (!data) return <div className="text-center py-8">Đang tải dữ liệu...</div>;

    switch (activeFunction) {
      case "attrition":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={listData}
                dataKey="value"
                nameKey="label"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={{ fill: "#ffffff" }}
              >
                {listData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: "#1e3a8a", border: "1px solid #3b82f6", color: "#fff" }} />
              <Legend wrapperStyle={{ color: "#fff" }} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        );

      case "department":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={listData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="department" stroke="#fff" tick={{ fill: "#fff" }} />
              <YAxis stroke="#fff" tick={{ fill: "#fff" }} />
              <Tooltip contentStyle={{ backgroundColor: "#1e3a8a", border: "1px solid #3b82f6", color: "#fff" }} />
              <Legend wrapperStyle={{ color: "#fff" }} />
              <Bar dataKey="total" fill="#3b82f6" name="Tổng nhân viên" />
              <Bar dataKey="attrition" fill="#ef4444" name="Nghỉ việc" />
            </BarChart>
          </ResponsiveContainer>
        );

      case "gender":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={listData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="gender" stroke="#fff" tick={{ fill: "#fff" }} />
              <YAxis stroke="#fff" tick={{ fill: "#fff" }} />
              <Tooltip contentStyle={{ backgroundColor: "#1e3a8a", border: "1px solid #3b82f6", color: "#fff" }} />
              <Legend wrapperStyle={{ color: "#fff" }} />
              <Bar dataKey="total" fill="#8b5cf6" name="Tổng" />
              <Bar dataKey="attrition" fill="#ef4444" name="Nghỉ việc" />
            </BarChart>
          </ResponsiveContainer>
        );

      case "age":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={listData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="age_group" stroke="#fff" tick={{ fill: "#fff" }} />
              <YAxis stroke="#fff" tick={{ fill: "#fff" }} />
              <Tooltip contentStyle={{ backgroundColor: "#1e3a8a", border: "1px solid #3b82f6", color: "#fff" }} />
              <Legend wrapperStyle={{ color: "#fff" }} />
              <Line type="monotone" dataKey="total" stroke="#3b82f6" name="Tổng" />
              <Line type="monotone" dataKey="attrition" stroke="#ef4444" name="Nghỉ việc" />
            </LineChart>
          </ResponsiveContainer>
        );

      case "salary":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={listData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="label" angle={-45} textAnchor="end" height={80} stroke="#fff" tick={{ fill: "#fff" }} />
              <YAxis stroke="#fff" tick={{ fill: "#fff" }} />
              <Tooltip 
                formatter={(value) => `$${Number(value).toLocaleString()}`}
                contentStyle={{ backgroundColor: "#1e3a8a", border: "1px solid #3b82f6", color: "#fff" }}
              />
              <Legend wrapperStyle={{ color: "#fff" }} />
              <Bar dataKey="value" fill="#10b981" name="Giá trị ($)" />
            </BarChart>
          </ResponsiveContainer>
        );

      case "jobRole":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={listData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis type="number" stroke="#fff" tick={{ fill: "#fff" }} />
              <YAxis type="category" dataKey="job_role" width={150} stroke="#fff" tick={{ fill: "#fff" }} />
              <Tooltip contentStyle={{ backgroundColor: "#1e3a8a", border: "1px solid #3b82f6", color: "#fff" }} />
              <Legend wrapperStyle={{ color: "#fff" }} />
              <Bar dataKey="total" fill="#10b981" name="Tổng" />
            </BarChart>
          </ResponsiveContainer>
        );

      case "education":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={listData}
                dataKey="total"
                nameKey="education_field"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={{ fill: "#ffffff" }}
              >
                {listData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: "#1e3a8a", border: "1px solid #3b82f6", color: "#fff" }} />
              <Legend wrapperStyle={{ color: "#fff" }} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        );

      case "tenure":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={listData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="tenure_group" stroke="#fff" tick={{ fill: "#fff" }} />
              <YAxis stroke="#fff" tick={{ fill: "#fff" }} />
              <Tooltip contentStyle={{ backgroundColor: "#1e3a8a", border: "1px solid #3b82f6", color: "#fff" }} />
              <Legend wrapperStyle={{ color: "#fff" }} />
              <Bar dataKey="total" fill="#f59e0b" name="Tổng" />
              <Bar dataKey="attrition" fill="#ef4444" name="Nghỉ việc" />
            </BarChart>
          </ResponsiveContainer>
        );

      case "workLifeBalance":
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={listData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
              <XAxis dataKey="rating" label={{ value: "Đánh giá", position: "insideBottom", fill: "#fff" }} stroke="#fff" tick={{ fill: "#fff" }} />
              <YAxis stroke="#fff" tick={{ fill: "#fff" }} />
              <Tooltip contentStyle={{ backgroundColor: "#1e3a8a", border: "1px solid #3b82f6", color: "#fff" }} />
              <Legend wrapperStyle={{ color: "#fff" }} />
              <Bar dataKey="total" fill="#ec4899" name="Tổng" />
            </BarChart>
          </ResponsiveContainer>
        );

      default:
        return <div>No chart available</div>;
    }
  };

  const renderListData = () => {
    if (loading) return <div className="text-center py-4 text-blue-300">Đang tải...</div>;
    if (!data) return <div className="text-center py-4 text-gray-400">Chưa có dữ liệu</div>;
    
    switch (activeFunction) {
      case "attrition":
        return (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-white">
              <thead className="bg-blue-900/50 border-b border-blue-700">
                <tr>
                  <th className="p-2 text-left">Chỉ số</th>
                  <th className="p-2 text-right">Giá trị</th>
                  <th className="p-2 text-right">Tỷ lệ %</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-blue-800/30 hover:bg-blue-900/30">
                  <td className="p-2">Tổng nhân viên</td>
                  <td className="p-2 text-right font-bold">{data.total_employees}</td>
                  <td className="p-2 text-right">100%</td>
                </tr>
                <tr className="border-b border-blue-800/30 hover:bg-blue-900/30">
                  <td className="p-2 text-red-300">Nghỉ việc</td>
                  <td className="p-2 text-right font-bold text-red-300">{data.attrition_count}</td>
                  <td className="p-2 text-right text-red-300">{data.attrition_rate}%</td>
                </tr>
                <tr className="border-b border-blue-800/30 hover:bg-blue-900/30">
                  <td className="p-2 text-green-300">Không nghỉ việc</td>
                  <td className="p-2 text-right font-bold text-green-300">{data.retention_count}</td>
                  <td className="p-2 text-right text-green-300">{data.retention_rate}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        );

      case "department":
        return (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-white">
              <thead className="bg-blue-900/50 border-b border-blue-700">
                <tr>
                  <th className="p-2 text-left">Phòng ban</th>
                  <th className="p-2 text-right">Tổng</th>
                  <th className="p-2 text-right">Nghỉ việc</th>
                  <th className="p-2 text-right">Tuổi TB</th>
                  <th className="p-2 text-right">Lương TB</th>
                  <th className="p-2 text-right">Thâm niên TB</th>
                </tr>
              </thead>
              <tbody>
                {listData.map((item, idx) => (
                  <tr key={idx} className="border-b border-blue-800/30 hover:bg-blue-900/30">
                    <td className="p-2">{item.department || "N/A"}</td>
                    <td className="p-2 text-right">{item.total || 0}</td>
                    <td className="p-2 text-right text-red-300">{item.attrition || 0}</td>
                    <td className="p-2 text-right">{item.average_age?.toFixed(1) || "N/A"}</td>
                    <td className="p-2 text-right">${(item.average_income || 0).toLocaleString()}</td>
                    <td className="p-2 text-right">{item.average_tenure?.toFixed(1) || "0"} năm</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case "gender":
        return (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-white">
              <thead className="bg-blue-900/50 border-b border-blue-700">
                <tr>
                  <th className="p-2 text-left">Giới tính</th>
                  <th className="p-2 text-right">Tổng</th>
                  <th className="p-2 text-right">Nghỉ việc</th>
                  <th className="p-2 text-right">Tỷ lệ nghỉ</th>
                  <th className="p-2 text-right">Lương TB</th>
                </tr>
              </thead>
              <tbody>
                {listData.map((item, idx) => (
                  <tr key={idx} className="border-b border-blue-800/30 hover:bg-blue-900/30">
                    <td className="p-2">{item.gender || "N/A"}</td>
                    <td className="p-2 text-right">{item.total || 0}</td>
                    <td className="p-2 text-right text-red-300">{item.attrition || 0}</td>
                    <td className="p-2 text-right">
                      {item.total > 0 ? ((item.attrition / item.total) * 100).toFixed(1) : "0"}%
                    </td>
                    <td className="p-2 text-right">${(item.average_income || 0).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case "age":
        return (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-white">
              <thead className="bg-blue-900/50 border-b border-blue-700">
                <tr>
                  <th className="p-2 text-left">Nhóm tuổi</th>
                  <th className="p-2 text-right">Tổng</th>
                  <th className="p-2 text-right">Nghỉ việc</th>
                  <th className="p-2 text-right">Tỷ lệ nghỉ</th>
                  <th className="p-2 text-right">Lương TB</th>
                </tr>
              </thead>
              <tbody>
                {listData.map((item, idx) => (
                  <tr key={idx} className="border-b border-blue-800/30 hover:bg-blue-900/30">
                    <td className="p-2">{item.age_group || "N/A"}</td>
                    <td className="p-2 text-right">{item.total || 0}</td>
                    <td className="p-2 text-right text-red-300">{item.attrition || 0}</td>
                    <td className="p-2 text-right">
                      {item.total > 0 ? ((item.attrition / item.total) * 100).toFixed(1) : "0"}%
                    </td>
                    <td className="p-2 text-right">${(item.average_income || 0).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case "salary":
        return (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-white">
              <thead className="bg-blue-900/50 border-b border-blue-700">
                <tr>
                  <th className="p-2 text-left">Chỉ số</th>
                  <th className="p-2 text-right">Giá trị ($)</th>
                </tr>
              </thead>
              <tbody>
                {listData.map((item, idx) => (
                  <tr key={idx} className="border-b border-blue-800/30 hover:bg-blue-900/30">
                    <td className="p-2">{item.label || "N/A"}</td>
                    <td className="p-2 text-right font-bold">${(item.value || 0).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case "jobRole":
        return (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-white">
              <thead className="bg-blue-900/50 border-b border-blue-700">
                <tr>
                  <th className="p-2 text-left">Vị trí công việc</th>
                  <th className="p-2 text-right">Tổng</th>
                  <th className="p-2 text-right">Nghỉ việc</th>
                  <th className="p-2 text-right">Tỷ lệ nghỉ</th>
                  <th className="p-2 text-right">Lương TB</th>
                </tr>
              </thead>
              <tbody>
                {listData.map((item, idx) => (
                  <tr key={idx} className="border-b border-blue-800/30 hover:bg-blue-900/30">
                    <td className="p-2">{item.job_role || "N/A"}</td>
                    <td className="p-2 text-right">{item.total || 0}</td>
                    <td className="p-2 text-right text-red-300">{item.attrition || 0}</td>
                    <td className="p-2 text-right">
                      {item.total > 0 ? ((item.attrition / item.total) * 100).toFixed(1) : "0"}%
                    </td>
                    <td className="p-2 text-right">${(item.average_income || 0).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case "education":
        return (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-white">
              <thead className="bg-blue-900/50 border-b border-blue-700">
                <tr>
                  <th className="p-2 text-left">Lĩnh vực học</th>
                  <th className="p-2 text-right">Tổng</th>
                  <th className="p-2 text-right">Nghỉ việc</th>
                  <th className="p-2 text-right">Tỷ lệ nghỉ</th>
                </tr>
              </thead>
              <tbody>
                {listData.map((item, idx) => (
                  <tr key={idx} className="border-b border-blue-800/30 hover:bg-blue-900/30">
                    <td className="p-2">{item.education_field || "N/A"}</td>
                    <td className="p-2 text-right">{item.total || 0}</td>
                    <td className="p-2 text-right text-red-300">{item.attrition || 0}</td>
                    <td className="p-2 text-right">
                      {item.total > 0 ? ((item.attrition / item.total) * 100).toFixed(1) : "0"}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case "tenure":
        return (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-white">
              <thead className="bg-blue-900/50 border-b border-blue-700">
                <tr>
                  <th className="p-2 text-left">Thâm niên</th>
                  <th className="p-2 text-right">Tổng</th>
                  <th className="p-2 text-right">Nghỉ việc</th>
                  <th className="p-2 text-right">Tỷ lệ nghỉ</th>
                </tr>
              </thead>
              <tbody>
                {listData.map((item, idx) => (
                  <tr key={idx} className="border-b border-blue-800/30 hover:bg-blue-900/30">
                    <td className="p-2">{item.tenure_group || "N/A"}</td>
                    <td className="p-2 text-right">{item.total || 0}</td>
                    <td className="p-2 text-right text-red-300">{item.attrition || 0}</td>
                    <td className="p-2 text-right">
                      {item.total > 0 ? ((item.attrition / item.total) * 100).toFixed(1) : "0"}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      case "workLifeBalance":
        return (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-white">
              <thead className="bg-blue-900/50 border-b border-blue-700">
                <tr>
                  <th className="p-2 text-left">Mức đánh giá</th>
                  <th className="p-2 text-right">Tổng</th>
                  <th className="p-2 text-right">Nghỉ việc</th>
                  <th className="p-2 text-right">Tỷ lệ nghỉ</th>
                </tr>
              </thead>
              <tbody>
                {listData.map((item, idx) => (
                  <tr key={idx} className="border-b border-blue-800/30 hover:bg-blue-900/30">
                    <td className="p-2">Rating {item.rating || "N/A"}</td>
                    <td className="p-2 text-right">{item.total || 0}</td>
                    <td className="p-2 text-right text-red-300">{item.attrition || 0}</td>
                    <td className="p-2 text-right">
                      {item.total > 0 ? ((item.attrition / item.total) * 100).toFixed(1) : "0"}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );

      default:
        return (
          <div className="text-center py-4 text-gray-400">
            Không có dữ liệu
          </div>
        );
    }
  };

  const functionButtons = [
    { id: "attrition" as StatFunction, label: "Tỷ lệ nghỉ việc chung", icon: Users },
    { id: "department" as StatFunction, label: "Theo phòng ban", icon: Building2 },
    { id: "gender" as StatFunction, label: "Theo giới tính", icon: UserCheck },
    { id: "age" as StatFunction, label: "Theo độ tuổi", icon: Calendar },
    { id: "salary" as StatFunction, label: "Theo mức lương", icon: DollarSign },
    { id: "jobRole" as StatFunction, label: "Theo công việc", icon: Briefcase },
    { id: "education" as StatFunction, label: "Theo lĩnh vực học", icon: GraduationCap },
    { id: "tenure" as StatFunction, label: "Theo thâm niên", icon: Award },
    { id: "workLifeBalance" as StatFunction, label: "Theo mức hài lòng", icon: Heart },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white flex items-center gap-2">
          <TrendingUp className="w-8 h-8" />
          Retain360
        </h1>
        <p className="text-blue-200 mt-1">Thống kê nhân sự IBM HR</p>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="statistics" className="space-y-4">
        <TabsList className="bg-blue-800/50 border border-blue-700 p-2">
          <TabsTrigger 
            value="statistics" 
            className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-white text-base px-6 py-3 flex items-center gap-2"
          >
            <TrendingUp className="w-5 h-5" />
            Statistics
          </TabsTrigger>
          <TabsTrigger 
            value="ml" 
            className="data-[state=active]:bg-blue-600 data-[state=active]:text-white text-white text-base px-6 py-3 flex items-center gap-2"
          >
            <Award className="w-5 h-5" />
            Machine Learning
          </TabsTrigger>
        </TabsList>

        {/* Statistics Tab */}
        <TabsContent value="statistics" className="space-y-4">
          {/* Info Card */}
          <Card className="bg-blue-800/30 border-blue-700 text-white">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Thống kê nhân sự IBM HR
              </CardTitle>
              <CardDescription className="text-blue-200">
                Tìm kiếm nhân viên... • Tổng số nhân viên: {totalCount}
              </CardDescription>
            </CardHeader>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Function Panel */}
            <Card className="bg-blue-800/30 border-blue-700">
              <CardHeader>
                <CardTitle className="text-white text-lg">Chức năng thống kê</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {functionButtons.map((btn) => {
                  const Icon = btn.icon;
                  return (
                    <Button
                      key={btn.id}
                      variant={activeFunction === btn.id ? "default" : "outline"}
                      className={`w-full justify-start ${
                        activeFunction === btn.id
                          ? "bg-blue-600 text-white"
                          : "bg-blue-900/50 text-blue-100 border-blue-700 hover:bg-blue-800"
                      }`}
                      onClick={() => setActiveFunction(btn.id)}
                    >
                      <Icon className="w-4 h-4 mr-2" />
                      {btn.label}
                    </Button>
                  );
                })}
              </CardContent>
            </Card>

            {/* Data List Panel */}
            <Card className="bg-blue-800/30 border-blue-700">
              <CardHeader>
                <CardTitle className="text-white text-lg">Danh sách dữ liệu IBM HR</CardTitle>
                <CardDescription className="text-blue-200">
                  {activeFunction === "attrition" && "Thống kê tổng quan nghỉ việc"}
                  {activeFunction === "department" && "Chi tiết theo phòng ban"}
                  {activeFunction === "gender" && "Phân bổ theo giới tính"}
                  {activeFunction === "age" && "Phân nhóm theo độ tuổi"}
                  {activeFunction === "salary" && "Thống kê mức lương"}
                  {activeFunction === "jobRole" && "Phân bổ theo vị trí"}
                  {activeFunction === "education" && "Theo lĩnh vực học"}
                  {activeFunction === "tenure" && "Phân nhóm thâm niên"}
                  {activeFunction === "workLifeBalance" && "Đánh giá công việc - cuộc sống"}
                </CardDescription>
              </CardHeader>
              <CardContent className="max-h-96 overflow-y-auto">{renderListData()}</CardContent>
            </Card>

            {/* Chart Panel */}
            <Card className="bg-blue-800/30 border-blue-700">
              <CardHeader>
                <CardTitle className="text-white text-lg">Tỷ lệ nghỉ việc chung</CardTitle>
              </CardHeader>
              <CardContent className="rounded-lg p-4">{renderChart()}</CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Machine Learning Tab */}
        <TabsContent value="ml">
          <Card className="bg-blue-800/30 border-blue-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Brain className="w-6 h-6" />
                Machine Learning
              </CardTitle>
              <CardDescription className="text-blue-200">
                Coming soon - ML models for employee attrition prediction
              </CardDescription>
            </CardHeader>
            <CardContent className="text-white">
              <div className="flex items-center gap-3 p-6 bg-blue-900/30 rounded-lg border border-blue-700">
                <Cpu className="w-12 h-12 text-blue-400" />
                <div>
                  <p className="text-lg font-semibold">Machine learning features will be available here.</p>
                  <p className="text-blue-300 text-sm mt-1">AI-powered employee attrition prediction & analysis</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
