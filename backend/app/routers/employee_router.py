from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.services.employee_service import EmployeeService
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

router = APIRouter(prefix="/employees", tags=["Employees"])


def get_employee_service(db: Session = Depends(get_db)) -> EmployeeService:
    """Dependency to get employee service"""
    return EmployeeService(db)


@router.get("/", response_model=List[EmployeeResponse])
def get_employees(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=2000),
    service: EmployeeService = Depends(get_employee_service),
):
    """Get all employees with pagination"""
    return service.get_all_employees(skip, limit)


@router.get("/count")
def get_employee_count(service: EmployeeService = Depends(get_employee_service)):
    """Get total employee count"""
    return {"total": service.get_total_count()}


@router.get("/{employee_id}", response_model=EmployeeResponse)
def get_employee(
    employee_id: int,
    service: EmployeeService = Depends(get_employee_service),
):
    """Get employee by ID"""
    try:
        return service.get_employee_by_id(employee_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/", response_model=EmployeeResponse)
def create_employee(
    employee: EmployeeCreate,
    service: EmployeeService = Depends(get_employee_service),
):
    """Create a new employee"""
    try:
        return service.create_employee(employee)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/bulk")
def create_employees_bulk(
    employees: List[EmployeeCreate],
    service: EmployeeService = Depends(get_employee_service),
):
    """Create multiple employees"""
    return service.bulk_create_employees(employees)


@router.post("/filter", response_model=List[EmployeeResponse])
def filter_employees(
    filters: EmployeeFilter,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    service: EmployeeService = Depends(get_employee_service),
):
    """Filter employees based on criteria"""
    return service.filter_employees(filters, skip, limit)


@router.get("/filter-options/all")
def get_filter_options(service: EmployeeService = Depends(get_employee_service)):
    """Get all available filter options"""
    return service.get_filter_options()


# Statistics Endpoints
@router.get("/stats/attrition", response_model=AttritionStats)
def get_attrition_stats(service: EmployeeService = Depends(get_employee_service)):
    """Get overall attrition statistics"""
    return service.get_attrition_statistics()


@router.get("/stats/department", response_model=List[DepartmentStats])
def get_department_stats(service: EmployeeService = Depends(get_employee_service)):
    """Get statistics by department"""
    return service.get_department_statistics()


@router.get("/stats/gender", response_model=List[GenderStats])
def get_gender_stats(service: EmployeeService = Depends(get_employee_service)):
    """Get statistics by gender"""
    return service.get_gender_statistics()


@router.get("/stats/age-group", response_model=List[AgeGroupStats])
def get_age_group_stats(service: EmployeeService = Depends(get_employee_service)):
    """Get statistics by age group"""
    return service.get_age_group_statistics()


@router.get("/stats/salary", response_model=SalaryStats)
def get_salary_stats(service: EmployeeService = Depends(get_employee_service)):
    """Get salary statistics"""
    return service.get_salary_statistics()


@router.get("/stats/job-role")
def get_job_role_stats(service: EmployeeService = Depends(get_employee_service)):
    """Get statistics by job role"""
    return service.get_job_role_statistics()


@router.get("/stats/education-field")
def get_education_field_stats(service: EmployeeService = Depends(get_employee_service)):
    """Get statistics by education field"""
    return service.get_education_field_statistics()


@router.get("/stats/tenure")
def get_tenure_stats(service: EmployeeService = Depends(get_employee_service)):
    """Get statistics by tenure"""
    return service.get_tenure_statistics()


@router.get("/stats/work-life-balance")
def get_work_life_balance_stats(service: EmployeeService = Depends(get_employee_service)):
    """Get statistics by work-life balance"""
    return service.get_work_life_balance_statistics()
