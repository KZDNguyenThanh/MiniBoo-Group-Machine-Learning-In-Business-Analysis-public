from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.repositories.employee_repository import EmployeeRepository
from app.schemas.employee_schema import (
    EmployeeResponse,
    EmployeeCreate,
    EmployeeFilter,
    AttritionStats,
    DepartmentStats,
    GenderStats,
    AgeGroupStats,
    SalaryStats,
)


class EmployeeService:

    def __init__(self, db: Session):
        self.repository = EmployeeRepository(db)

    def get_all_employees(self, skip: int = 0, limit: int = 100) -> List[EmployeeResponse]:
        employees = self.repository.get_all(skip, limit)
        return [EmployeeResponse.from_orm(emp) for emp in employees]

    def get_employee_by_id(self, employee_id: int) -> EmployeeResponse:
        employee = self.repository.get_by_id(employee_id)
        if not employee:
            raise ValueError(f"Employee with ID {employee_id} not found")
        return EmployeeResponse.from_orm(employee)

    def create_employee(self, employee: EmployeeCreate) -> EmployeeResponse:
        # Check if employee number already exists
        existing = self.repository.get_by_employee_number(employee.employee_number)
        if existing:
            raise ValueError(f"Employee number {employee.employee_number} already exists")
        
        db_employee = self.repository.create(employee)
        return EmployeeResponse.from_orm(db_employee)

    def bulk_create_employees(self, employees: List[EmployeeCreate]) -> Dict[str, Any]:
        count = self.repository.create_bulk(employees)
        return {"message": f"Successfully created {count} employees", "count": count}

    def filter_employees(
        self, filters: EmployeeFilter, skip: int = 0, limit: int = 100
    ) -> List[EmployeeResponse]:
        employees = self.repository.filter_employees(filters, skip, limit)
        return [EmployeeResponse.from_orm(emp) for emp in employees]

    def get_attrition_statistics(self) -> AttritionStats:
        stats = self.repository.get_attrition_stats()
        return AttritionStats(**stats)

    def get_department_statistics(self) -> List[DepartmentStats]:
        stats = self.repository.get_stats_by_department()
        return [DepartmentStats(**stat) for stat in stats]

    def get_gender_statistics(self) -> List[GenderStats]:
        stats = self.repository.get_stats_by_gender()
        return [GenderStats(**stat) for stat in stats]

    def get_age_group_statistics(self) -> List[AgeGroupStats]:
        stats = self.repository.get_stats_by_age_group()
        return [AgeGroupStats(**stat) for stat in stats]

    def get_salary_statistics(self) -> SalaryStats:
        stats = self.repository.get_salary_stats()
        return SalaryStats(**stats)

    def get_job_role_statistics(self) -> List[Dict[str, Any]]:
        return self.repository.get_stats_by_job_role()

    def get_education_field_statistics(self) -> List[Dict[str, Any]]:
        return self.repository.get_stats_by_education_field()

    def get_tenure_statistics(self) -> List[Dict[str, Any]]:
        return self.repository.get_stats_by_tenure()

    def get_work_life_balance_statistics(self) -> List[Dict[str, Any]]:
        return self.repository.get_stats_by_work_life_balance()

    def get_filter_options(self) -> Dict[str, List[str]]:
        return {
            "departments": self.repository.get_unique_values("department"),
            "genders": self.repository.get_unique_values("gender"),
            "job_roles": self.repository.get_unique_values("job_role"),
            "education_fields": self.repository.get_unique_values("education_field"),
            "marital_statuses": self.repository.get_unique_values("marital_status"),
        }

    def get_total_count(self) -> int:
        return self.repository.count()
