import sys
import os
import pandas as pd
from pathlib import Path

# Add backend directory to path
backend_dir = Path(__file__).parent.parent.parent
sys.path.insert(0, str(backend_dir))

from app.core.database import SessionLocal, Base, engine
from app.models.employee_model import Employee
from app.schemas.employee_schema import EmployeeCreate
from app.services.employee_service import EmployeeService


def clean_column_name(col: str) -> str:
    # Handle special cases
    replacements = {
        'Age': 'age',
        'Attrition': 'attrition',
        'BusinessTravel': 'business_travel',
        'DailyRate': 'daily_rate',
        'Department': 'department',
        'DistanceFromHome': 'distance_from_home',
        'Education': 'education',
        'EducationField': 'education_field',
        'EmployeeCount': 'employee_count',
        'EmployeeNumber': 'employee_number',
        'EnvironmentSatisfaction': 'environment_satisfaction',
        'Gender': 'gender',
        'HourlyRate': 'hourly_rate',
        'JobInvolvement': 'job_involvement',
        'JobLevel': 'job_level',
        'JobRole': 'job_role',
        'JobSatisfaction': 'job_satisfaction',
        'MaritalStatus': 'marital_status',
        'MonthlyIncome': 'monthly_income',
        'MonthlyRate': 'monthly_rate',
        'NumCompaniesWorked': 'num_companies_worked',
        'Over18': 'over18',
        'OverTime': 'over_time',
        'PercentSalaryHike': 'percent_salary_hike',
        'PerformanceRating': 'performance_rating',
        'RelationshipSatisfaction': 'relationship_satisfaction',
        'StandardHours': 'standard_hours',
        'StockOptionLevel': 'stock_option_level',
        'TotalWorkingYears': 'total_working_years',
        'TrainingTimesLastYear': 'training_times_last_year',
        'WorkLifeBalance': 'work_life_balance',
        'YearsAtCompany': 'years_at_company',
        'YearsInCurrentRole': 'years_in_current_role',
        'YearsSinceLastPromotion': 'years_since_last_promotion',
        'YearsWithCurrManager': 'years_with_curr_manager',
    }
    return replacements.get(col, col.lower())


def import_csv_data():
    print("Starting employee data import...")
    
    # csv path
    csv_path = Path(__file__).parent.parent.parent.parent / "data" / "raw" / "WA_Fn-UseC_-HR-Employee-Attrition.csv"
    
    if not csv_path.exists():
        print(f"ERROR: CSV file not found at: {csv_path}")
        return
    
    print(f"Reading CSV from: {csv_path}")
    
    # read csv
    df = pd.read_csv(csv_path)
    print(f"Found {len(df)} records in CSV")
    
    # rename cols
    df.columns = [clean_column_name(col) for col in df.columns]
    
    # create tables
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    
    # create session
    db = SessionLocal()
    
    try:
        # chk existing data
        existing_count = db.query(Employee).count()
        if existing_count > 0:
            print(f"WARNING: Database already contains {existing_count} employees")
            response = input("Do you want to clear existing data and reimport? (yes/no): ")
            if response.lower() == 'yes':
                print("Clearing existing data...")
                db.query(Employee).delete()
                db.commit()
            else:
                print("Import cancelled")
                return
        
        # convert df to dict
        records = df.to_dict('records')
        
        # create emp objects
        print("Inserting records into database...")
        employees = [Employee(**record) for record in records]
        
        # bulk insert
        db.bulk_save_objects(employees)
        db.commit()
        
        # verify
        final_count = db.query(Employee).count()
        print(f"Successfully imported {final_count} employees!")
        
        # show stats
        print("\nSample Statistics:")
        print(f"   - Total Employees: {final_count}")
        
        attrition_count = db.query(Employee).filter(Employee.attrition == "Yes").count()
        print(f"   - Attrition: {attrition_count} ({(attrition_count/final_count*100):.1f}%)")
        
        departments = db.query(Employee.department).distinct().count()
        print(f"   - Departments: {departments}")
        
        print("\nImport completed successfully!")
        
    except Exception as e:
        print(f"ERROR: Error during import: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    import_csv_data()
