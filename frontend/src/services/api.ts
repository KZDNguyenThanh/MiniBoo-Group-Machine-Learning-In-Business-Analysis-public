import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

api.interceptors.request.use((config) => {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  if (token) {
    config.headers = config.headers ?? {}; // đảm bảo headers tồn tại
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Employee API
export const employeeApi = {
  getAll: (skip = 0, limit = 100) => 
    api.get(`/api/employees/?skip=${skip}&limit=${limit}`),
  
  getCount: () => 
    api.get("/api/employees/count/"),
  
  filter: (filters: any, skip = 0, limit = 100) =>
    api.post(`/api/employees/filter?skip=${skip}&limit=${limit}`, filters),
  
  getFilterOptions: () =>
    api.get("/api/employees/filter-options/all"),
  
  // Statistics
  getAttritionStats: () =>
    api.get("/api/employees/stats/attrition"),
  
  getDepartmentStats: () =>
    api.get("/api/employees/stats/department"),
  
  getGenderStats: () =>
    api.get("/api/employees/stats/gender"),
  
  getAgeGroupStats: () =>
    api.get("/api/employees/stats/age-group"),
  
  getSalaryStats: () =>
    api.get("/api/employees/stats/salary"),
  
  getJobRoleStats: () =>
    api.get("/api/employees/stats/job-role"),
  
  getEducationFieldStats: () =>
    api.get("/api/employees/stats/education-field"),
  
  getTenureStats: () =>
    api.get("/api/employees/stats/tenure"),
  
  getWorkLifeBalanceStats: () =>
    api.get("/api/employees/stats/work-life-balance"),
};

export default api;
