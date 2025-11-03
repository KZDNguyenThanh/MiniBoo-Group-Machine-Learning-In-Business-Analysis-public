from pydantic import BaseModel
from typing import Optional


class EmployeeBase(BaseModel):
    age: int
    attrition: str
    business_travel: str
    daily_rate: int
    department: str
    distance_from_home: int
    education: int
    education_field: str
    employee_count: int
    employee_number: int
    environment_satisfaction: int
    gender: str
    hourly_rate: int
    job_involvement: int
    job_level: int
    job_role: str
    job_satisfaction: int
    marital_status: str
    monthly_income: int
    monthly_rate: int
    num_companies_worked: int
    over18: str
    over_time: str
    percent_salary_hike: int
    performance_rating: int
    relationship_satisfaction: int
    standard_hours: int
    stock_option_level: int
    total_working_years: int
    training_times_last_year: int
    work_life_balance: int
    years_at_company: int
    years_in_current_role: int
    years_since_last_promotion: int
    years_with_curr_manager: int


class EmployeeCreate(EmployeeBase):
    pass


class EmployeeResponse(EmployeeBase):
    id: int

    class Config:
        from_attributes = True
        orm_mode = True


class EmployeeFilter(BaseModel):
    department: Optional[str] = None
    gender: Optional[str] = None
    age_min: Optional[int] = None
    age_max: Optional[int] = None
    job_role: Optional[str] = None
    attrition: Optional[str] = None
    education_field: Optional[str] = None
    marital_status: Optional[str] = None


class AttritionStats(BaseModel):
    total_employees: int
    attrition_count: int
    retention_count: int
    attrition_rate: float
    retention_rate: float


class DepartmentStats(BaseModel):
    department: str
    total: int
    attrition: int
    average_age: float
    average_income: float
    average_tenure: float


class GenderStats(BaseModel):
    gender: str
    total: int
    attrition: int
    average_income: float


class AgeGroupStats(BaseModel):
    age_group: str
    total: int
    attrition: int
    average_income: float


class SalaryStats(BaseModel):
    min_income: int
    max_income: int
    avg_income: float
    median_income: float
