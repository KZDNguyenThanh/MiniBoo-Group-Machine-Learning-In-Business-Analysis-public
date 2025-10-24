/**
 * Statistics Service Class
 * Quản lý việc fetch và xử lý dữ liệu thống kê
 */

import { employeeApi } from "../../frontend/src/services/api";
import type {
  StatFunction,
  AttritionData,
  SalaryListItem,
} from "./types";

export class StatisticsService {
  /**
   * Load dữ liệu theo loại function được chọn
   */
  static async loadData(func: StatFunction): Promise<{
    data: any;
    listData: any[];
  }> {
    try {
      switch (func) {
        case "attrition": {
          const response = await employeeApi.getAttritionStats();
          const attritionData = response.data as any;
          return {
            data: attritionData,
            listData: [
              {
                label: "Nghỉ việc",
                value: attritionData.attrition_count,
                color: "#ef4444",
              },
              {
                label: "Không nghỉ việc",
                value: attritionData.retention_count,
                color: "#3b82f6",
              },
            ],
          };
        }

        case "department": {
          const response = await employeeApi.getDepartmentStats();
          return {
            data: response.data,
            listData: response.data as any,
          };
        }

        case "gender": {
          const response = await employeeApi.getGenderStats();
          return {
            data: response.data,
            listData: response.data as any,
          };
        }

        case "age": {
          const response = await employeeApi.getAgeGroupStats();
          return {
            data: response.data,
            listData: response.data as any,
          };
        }

        case "salary": {
          const response = await employeeApi.getSalaryStats();
          const salaryData = response.data as any;
          const listData: SalaryListItem[] = [
            { label: "Lương thấp nhất", value: salaryData.min_income },
            { label: "Lương cao nhất", value: salaryData.max_income },
            { label: "Lương trung bình", value: Math.round(salaryData.avg_income) },
            { label: "Lương trung vị", value: salaryData.median_income },
          ];
          return {
            data: salaryData,
            listData,
          };
        }

        case "jobRole": {
          const response = await employeeApi.getJobRoleStats();
          return {
            data: response.data,
            listData: response.data as any,
          };
        }

        case "education": {
          const response = await employeeApi.getEducationFieldStats();
          return {
            data: response.data,
            listData: response.data as any,
          };
        }

        case "tenure": {
          const response = await employeeApi.getTenureStats();
          return {
            data: response.data,
            listData: response.data as any,
          };
        }

        case "workLifeBalance": {
          const response = await employeeApi.getWorkLifeBalanceStats();
          return {
            data: response.data,
            listData: response.data as any,
          };
        }

        default:
          throw new Error(`Unknown function: ${func}`);
      }
    } catch (error) {
      console.error(`Error loading data for ${func}:`, error);
      throw error;
    }
  }

  /**
   * Lấy tổng số nhân viên
   */
  static async getTotalCount(): Promise<number> {
    try {
      const response = await employeeApi.getCount();
      return response.data.total;
    } catch (error) {
      console.error("Error getting total count:", error);
      return 0;
    }
  }
}
