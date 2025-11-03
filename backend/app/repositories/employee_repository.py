from sqlalchemy.orm import Session
from sqlalchemy import func, case, and_
from typing import List, Optional, Dict, Any
from app.models.employee_model import Employee
from app.schemas.employee_schema import EmployeeCreate, EmployeeFilter
import statistics


class EmployeeRepository:

    def __init__(self, db: Session):
        self.db = db

    def get_all(self, skip: int = 0, limit: int = 1500) -> List[Employee]:
        """Get all employees with pagination"""
        return self.db.query(Employee).offset(skip).limit(limit).all()

    def get_by_id(self, employee_id: int) -> Optional[Employee]:
        """Get employee by ID"""
        return self.db.query(Employee).filter(Employee.id == employee_id).first()

    def get_by_employee_number(self, employee_number: int) -> Optional[Employee]:
        """Get employee by employee number"""
        return self.db.query(Employee).filter(
            Employee.employee_number == employee_number
        ).first()

    def create(self, employee: EmployeeCreate) -> Employee:
        """Create a new employee"""
        db_employee = Employee(**employee.dict())
        self.db.add(db_employee)
        self.db.commit()
        self.db.refresh(db_employee)
        return db_employee

    def create_bulk(self, employees: List[EmployeeCreate]) -> int:
        """Create multiple employees in bulk"""
        db_employees = [Employee(**emp.dict()) for emp in employees]
        self.db.bulk_save_objects(db_employees)
        self.db.commit()
        return len(db_employees)

    def count(self) -> int:
        """Count total employees"""
        return self.db.query(Employee).count()

    def filter_employees(self, filters: EmployeeFilter, skip: int = 0, limit: int = 100) -> List[Employee]:
        """Filter employees based on criteria"""
        query = self.db.query(Employee)

        if filters.department:
            query = query.filter(Employee.department == filters.department)
        if filters.gender:
            query = query.filter(Employee.gender == filters.gender)
        if filters.job_role:
            query = query.filter(Employee.job_role == filters.job_role)
        if filters.attrition:
            query = query.filter(Employee.attrition == filters.attrition)
        if filters.education_field:
            query = query.filter(Employee.education_field == filters.education_field)
        if filters.marital_status:
            query = query.filter(Employee.marital_status == filters.marital_status)
        if filters.age_min:
            query = query.filter(Employee.age >= filters.age_min)
        if filters.age_max:
            query = query.filter(Employee.age <= filters.age_max)

        return query.offset(skip).limit(limit).all()

    def get_attrition_stats(self) -> Dict[str, Any]:
        """Get overall attrition statistics"""
        total = self.db.query(func.count(Employee.id)).scalar()
        attrition_count = self.db.query(func.count(Employee.id)).filter(
            Employee.attrition == "Yes"
        ).scalar()
        retention_count = total - attrition_count

        return {
            "total_employees": total,
            "attrition_count": attrition_count,
            "retention_count": retention_count,
            "attrition_rate": round((attrition_count / total * 100), 2) if total > 0 else 0,
            "retention_rate": round((retention_count / total * 100), 2) if total > 0 else 0,
        }

    def get_stats_by_department(self) -> List[Dict[str, Any]]:
        """Get statistics grouped by department"""
        results = self.db.query(
            Employee.department,
            func.count(Employee.id).label("total"),
            func.sum(case((Employee.attrition == "Yes", 1), else_=0)).label("attrition"),
            func.avg(Employee.age).label("average_age"),
            func.avg(Employee.monthly_income).label("average_income"),
            func.avg(Employee.years_at_company).label("average_tenure"),
        ).group_by(Employee.department).all()

        return [
            {
                "department": row.department,
                "total": row.total,
                "attrition": row.attrition,
                "average_age": round(row.average_age, 1),
                "average_income": round(row.average_income, 2),
                "average_tenure": round(row.average_tenure, 1),
            }
            for row in results
        ]

    def get_stats_by_gender(self) -> List[Dict[str, Any]]:
        """Get statistics grouped by gender"""
        results = self.db.query(
            Employee.gender,
            func.count(Employee.id).label("total"),
            func.sum(case((Employee.attrition == "Yes", 1), else_=0)).label("attrition"),
            func.avg(Employee.monthly_income).label("average_income"),
        ).group_by(Employee.gender).all()

        return [
            {
                "gender": row.gender,
                "total": row.total,
                "attrition": row.attrition,
                "average_income": round(row.average_income, 2),
            }
            for row in results
        ]

    def get_stats_by_age_group(self) -> List[Dict[str, Any]]:
        """Get statistics grouped by age ranges"""
        age_groups = [
            ("18-25", 18, 25),
            ("26-35", 26, 35),
            ("36-45", 36, 45),
            ("46-55", 46, 55),
            ("56+", 56, 150),
        ]

        stats = []
        for group_name, min_age, max_age in age_groups:
            result = self.db.query(
                func.count(Employee.id).label("total"),
                func.sum(case((Employee.attrition == "Yes", 1), else_=0)).label("attrition"),
                func.avg(Employee.monthly_income).label("average_income"),
            ).filter(
                and_(Employee.age >= min_age, Employee.age <= max_age)
            ).first()

            if result.total > 0:
                stats.append({
                    "age_group": group_name,
                    "total": result.total,
                    "attrition": result.attrition,
                    "average_income": round(result.average_income, 2),
                })

        return stats

    def get_salary_stats(self) -> Dict[str, Any]:
        """Get salary statistics"""
        result = self.db.query(
            func.min(Employee.monthly_income).label("min_income"),
            func.max(Employee.monthly_income).label("max_income"),
            func.avg(Employee.monthly_income).label("avg_income"),
        ).first()

        # Get median
        incomes = [emp.monthly_income for emp in self.db.query(Employee.monthly_income).all()]
        median_income = statistics.median(incomes) if incomes else 0

        return {
            "min_income": result.min_income,
            "max_income": result.max_income,
            "avg_income": round(result.avg_income, 2),
            "median_income": median_income,
        }

    def get_stats_by_job_role(self) -> List[Dict[str, Any]]:
        """Get statistics grouped by job role"""
        results = self.db.query(
            Employee.job_role,
            func.count(Employee.id).label("total"),
            func.sum(case((Employee.attrition == "Yes", 1), else_=0)).label("attrition"),
            func.avg(Employee.monthly_income).label("average_income"),
        ).group_by(Employee.job_role).all()

        return [
            {
                "job_role": row.job_role,
                "total": row.total,
                "attrition": row.attrition,
                "average_income": round(row.average_income, 2),
            }
            for row in results
        ]

    def get_stats_by_education_field(self) -> List[Dict[str, Any]]:
        """Get statistics grouped by education field"""
        results = self.db.query(
            Employee.education_field,
            func.count(Employee.id).label("total"),
            func.sum(case((Employee.attrition == "Yes", 1), else_=0)).label("attrition"),
        ).group_by(Employee.education_field).all()

        return [
            {
                "education_field": row.education_field,
                "total": row.total,
                "attrition": row.attrition,
            }
            for row in results
        ]

    def get_stats_by_tenure(self) -> List[Dict[str, Any]]:
        """Get statistics grouped by years at company"""
        tenure_groups = [
            ("0-2 years", 0, 2),
            ("3-5 years", 3, 5),
            ("6-10 years", 6, 10),
            ("11-20 years", 11, 20),
            ("20+ years", 21, 100),
        ]

        stats = []
        for group_name, min_years, max_years in tenure_groups:
            result = self.db.query(
                func.count(Employee.id).label("total"),
                func.sum(case((Employee.attrition == "Yes", 1), else_=0)).label("attrition"),
            ).filter(
                and_(
                    Employee.years_at_company >= min_years,
                    Employee.years_at_company <= max_years
                )
            ).first()

            if result.total > 0:
                stats.append({
                    "tenure_group": group_name,
                    "total": result.total,
                    "attrition": result.attrition,
                })

        return stats

    def get_stats_by_work_life_balance(self) -> List[Dict[str, Any]]:
        """Get statistics by work-life balance rating"""
        results = self.db.query(
            Employee.work_life_balance,
            func.count(Employee.id).label("total"),
            func.sum(case((Employee.attrition == "Yes", 1), else_=0)).label("attrition"),
        ).group_by(Employee.work_life_balance).order_by(Employee.work_life_balance).all()

        return [
            {
                "rating": row.work_life_balance,
                "total": row.total,
                "attrition": row.attrition,
            }
            for row in results
        ]

    def get_unique_values(self, field: str) -> List[str]:
        """Get unique values for a specific field"""
        column = getattr(Employee, field, None)
        if column is None:
            return []
        
        results = self.db.query(column).distinct().all()
        return [row[0] for row in results if row[0] is not None]
