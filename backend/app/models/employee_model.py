from sqlalchemy import Column, Integer, String, Float
from app.core.database import Base


class Employee(Base):
    __tablename__ = "employees"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    age = Column(Integer)
    attrition = Column(String(10))
    business_travel = Column(String(50))
    daily_rate = Column(Integer)
    department = Column(String(100))
    distance_from_home = Column(Integer)
    education = Column(Integer)
    education_field = Column(String(100))
    employee_count = Column(Integer)
    employee_number = Column(Integer, unique=True, index=True)
    environment_satisfaction = Column(Integer)
    gender = Column(String(10))
    hourly_rate = Column(Integer)
    job_involvement = Column(Integer)
    job_level = Column(Integer)
    job_role = Column(String(100))
    job_satisfaction = Column(Integer)
    marital_status = Column(String(20))
    monthly_income = Column(Integer)
    monthly_rate = Column(Integer)
    num_companies_worked = Column(Integer)
    over18 = Column(String(1))
    over_time = Column(String(10))
    percent_salary_hike = Column(Integer)
    performance_rating = Column(Integer)
    relationship_satisfaction = Column(Integer)
    standard_hours = Column(Integer)
    stock_option_level = Column(Integer)
    total_working_years = Column(Integer)
    training_times_last_year = Column(Integer)
    work_life_balance = Column(Integer)
    years_at_company = Column(Integer)
    years_in_current_role = Column(Integer)
    years_since_last_promotion = Column(Integer)
    years_with_curr_manager = Column(Integer)

    def __repr__(self):
        return f"<Employee {self.employee_number}: {self.job_role}>"
