/**
 * Statistics Feature - Type Definitions
 * Định nghĩa các types cho module Statistics
 */

export type StatFunction = 
  | "attrition"
  | "department"
  | "gender"
  | "age"
  | "salary"
  | "jobRole"
  | "education"
  | "tenure"
  | "workLifeBalance";

export interface FunctionButton {
  id: StatFunction;
  label: string;
  icon: any; // LucideIcon type
}

export interface AttritionData {
  total_employees: number;
  attrition_count: number;
  retention_count: number;
  attrition_rate: number;
  retention_rate: number;
}

export interface DepartmentData {
  department: string;
  total: number;
  attrition: number;
  average_age: number;
  average_income: number;
  average_tenure: number;
}

export interface GenderData {
  gender: string;
  total: number;
  attrition: number;
  average_income: number;
}

export interface AgeGroupData {
  age_group: string;
  total: number;
  attrition: number;
  average_income: number;
}

export interface SalaryData {
  min_income: number;
  max_income: number;
  avg_income: number;
  median_income: number;
}

export interface SalaryListItem {
  label: string;
  value: number;
}

export interface JobRoleData {
  job_role: string;
  total: number;
  attrition: number;
  average_income: number;
}

export interface EducationFieldData {
  education_field: string;
  total: number;
  attrition: number;
}

export interface TenureData {
  tenure_group: string;
  total: number;
  attrition: number;
}

export interface WorkLifeBalanceData {
  rating: number;
  total: number;
  attrition: number;
}

export interface ChartDataItem {
  label?: string;
  value?: number;
  color?: string;
  [key: string]: any;
}
