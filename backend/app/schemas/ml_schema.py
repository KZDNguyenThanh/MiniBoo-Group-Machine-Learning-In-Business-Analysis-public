from pydantic import BaseModel
from typing import List, Optional, Dict, Any


class TrainModelRequest(BaseModel):
    selected_models: List[str]  # ["XGBoost", "CatBoost", "RandomForest", "DecisionTree"]
    selected_paths: List[str]  # ["A", "B"] or ["A"] or ["B"] or []
    
    class Config:
        schema_extra = {
            "example": {
                "selected_models": ["XGBoost", "CatBoost"],
                "selected_paths": ["A", "B"]
            }
        }


class ModelResult(BaseModel):
    model: str
    path: str
    accuracy: float
    precision: float
    recall: float
    f1: float
    auc: float


class BestMetric(BaseModel):
    score: float
    model: str
    path: str


class TrainModelResponse(BaseModel):
    success: bool
    message: str
    best_accuracy: BestMetric
    best_f1: BestMetric
    best_auc: BestMetric
    best_recall: BestMetric
    all_results: List[ModelResult]


class TunedModelResult(BaseModel):
    model: str
    path: str
    best_threshold: float
    accuracy: float
    precision: float
    recall: float
    f1: float
    auc: float
    compact_model_saved: bool
    

class TuneModelResponse(BaseModel):
    success: bool
    message: str
    tuned_result: TunedModelResult
    
    class Config:
        schema_extra = {
            "example": {
                "success": True,
                "message": "Training completed successfully",
                "best_accuracy": {
                    "score": 0.8654,
                    "model": "CatBoost",
                    "path": "A (Weight)"
                },
                "best_f1": {
                    "score": 0.5234,
                    "model": "XGBoost",
                    "path": "B (SMOTENC)"
                },
                "best_auc": {
                    "score": 0.8123,
                    "model": "CatBoost",
                    "path": "A (Weight)"
                },
                "best_recall": {
                    "score": 0.7456,
                    "model": "RandomForest",
                    "path": "B (SMOTENC)"
                },
                "all_results": [
                    {
                        "model": "XGBoost",
                        "path": "Baseline",
                        "accuracy": 0.8512,
                        "precision": 0.5123,
                        "recall": 0.4567,
                        "f1": 0.4821,
                        "auc": 0.7891
                    }
                ]
            }
        }


class PredictionRequest(BaseModel):
    JobRole: str
    OverTime: str
    Age: int
    NumCompaniesWorked: int
    DailyRate: int
    BusinessTravel: str
    EnvironmentSatisfaction: int
    StockOptionLevel: int
    YearsWithCurrManager: int
    TotalWorkingYears: int
    JobInvolvement: int
    JobSatisfaction: int
    MonthlyIncome: int
    WorkLifeBalance: int
    RelationshipSatisfaction: int
    
    class Config:
        schema_extra = {
            "example": {
                "JobRole": "Sales Executive",
                "OverTime": "Yes",
                "Age": 35,
                "NumCompaniesWorked": 3,
                "DailyRate": 800,
                "BusinessTravel": "Travel_Rarely",
                "EnvironmentSatisfaction": 3,
                "StockOptionLevel": 1,
                "YearsWithCurrManager": 5,
                "TotalWorkingYears": 10,
                "JobInvolvement": 3,
                "JobSatisfaction": 4,
                "MonthlyIncome": 5000,
                "WorkLifeBalance": 3,
                "RelationshipSatisfaction": 4
            }
        }


class ShapValue(BaseModel):
    feature: str
    value: float


class PredictionResponse(BaseModel):
    success: bool
    prediction: int  # 0 or 1
    probability: float  # probability of attrition (class 1)
    confidence: float  # confidence score
    risk_level: str  # "Low", "Medium", "High"
    shap_values: List[ShapValue]
    threshold: float  # threshold used for prediction
