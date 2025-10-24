/**
 * Statistics Configuration
 * Cấu hình các nút chức năng và constants
 */

import {
  Users,
  Building2,
  UserCheck,
  Calendar,
  DollarSign,
  Briefcase,
  GraduationCap,
  Award,
  Heart,
} from "lucide-react";
import type { FunctionButton, StatFunction } from "./types";

/**
 * Danh sách các nút chức năng thống kê
 */
export const FUNCTION_BUTTONS: FunctionButton[] = [
  {
    id: "attrition",
    label: "Tỷ lệ nghỉ việc chung",
    icon: Users,
  },
  {
    id: "department",
    label: "Theo phòng ban",
    icon: Building2,
  },
  {
    id: "gender",
    label: "Theo giới tính",
    icon: UserCheck,
  },
  {
    id: "age",
    label: "Theo độ tuổi",
    icon: Calendar,
  },
  {
    id: "salary",
    label: "Theo mức lương",
    icon: DollarSign,
  },
  {
    id: "jobRole",
    label: "Theo công việc",
    icon: Briefcase,
  },
  {
    id: "education",
    label: "Theo lĩnh vực học",
    icon: GraduationCap,
  },
  {
    id: "tenure",
    label: "Theo thâm niên",
    icon: Award,
  },
  {
    id: "workLifeBalance",
    label: "Theo mức hài lòng",
    icon: Heart,
  },
];

/**
 * Màu sắc cho charts
 */
export const CHART_COLORS = [
  "#3b82f6",
  "#ef4444",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
  "#84cc16",
];

/**
 * Mô tả cho từng function
 */
export const FUNCTION_DESCRIPTIONS: Record<StatFunction, string> = {
  attrition: "Thống kê tổng quan nghỉ việc",
  department: "Chi tiết theo phòng ban",
  gender: "Phân bổ theo giới tính",
  age: "Phân nhóm theo độ tuổi",
  salary: "Thống kê mức lương",
  jobRole: "Phân bổ theo vị trí",
  education: "Theo lĩnh vực học",
  tenure: "Phân nhóm thâm niên",
  workLifeBalance: "Đánh giá công việc - cuộc sống",
};
