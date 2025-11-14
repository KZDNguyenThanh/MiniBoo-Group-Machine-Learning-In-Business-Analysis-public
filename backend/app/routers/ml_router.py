from fastapi import APIRouter, UploadFile, File, HTTPException, Body
from typing import Dict, Any
import pandas as pd
import numpy as np
import io
import os
import joblib
from collections import Counter
from ..schemas.ml_schema import (
    TrainModelRequest, TrainModelResponse, 
    TuneModelResponse, TunedModelResult,
    PredictionRequest, PredictionResponse, ShapValue
)
from ..ml.model_trainer import ModelTrainer
from catboost import CatBoostClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score

router = APIRouter(prefix="/ml", tags=["Machine Learning"])

# Global variable to store uploaded dataset
_uploaded_dataset: pd.DataFrame = None


@router.post("/upload-dataset")
async def upload_dataset(file: UploadFile = File(...)) -> Dict[str, Any]:
    global _uploaded_dataset
    
    try:
        # chk file type
        if not file.filename.endswith('.csv'):
            raise HTTPException(status_code=400, detail="Only CSV files are allowed")
        
        # read content
        contents = await file.read()
        
        # load to df
        df = pd.read_csv(io.BytesIO(contents))
        
        # store globally
        _uploaded_dataset = df.copy()
        
        # calc stats
        total_rows = len(df)
        
        # get attrition rate
        if 'Attrition' in df.columns:
            attrition_count = (df['Attrition'] == 'Yes').sum()
            attrition_rate = (attrition_count / total_rows * 100) if total_rows > 0 else 0
            retention_count = total_rows - attrition_count
            
            # calc imbalance
            imbalance_ratio = retention_count / attrition_count if attrition_count > 0 else 0
            
            # dist for chart
            attrition_distribution = {
                "Left": round(attrition_rate, 1),
                "Stayed": round(100 - attrition_rate, 1)
            }
        else:
            attrition_rate = 0
            attrition_distribution = {"Left": 0, "Stayed": 0}
            imbalance_ratio = 0
        
        # missing vals %
        missing_values = df.isnull().sum().sum()
        total_values = df.size
        missing_percentage = (missing_values / total_values * 100) if total_values > 0 else 0
        
        # first 100 rows for display
        display_data = df.head(100).fillna('-').to_dict('records')
        
        # col names
        columns = df.columns.tolist()
        
        return {
            "success": True,
            "filename": file.filename,
            "statistics": {
                "total_rows": f"{total_rows:,}",
                "attrition_rate": f"{attrition_rate:.1f}%",
                "missing_values": f"{missing_percentage:.1f}%",
                "imbalance_ratio": f"{imbalance_ratio:.1f} : 1" if imbalance_ratio > 0 else "N/A"
            },
            "attrition_distribution": attrition_distribution,
            "data": display_data,
            "columns": columns,
            "total_columns": len(columns)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")


@router.get("/default-dataset")
async def get_default_dataset() -> Dict[str, Any]:
    global _uploaded_dataset
    
    try:
        # get proj root
        backend_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        project_root = os.path.dirname(backend_dir)
        default_path = os.path.join(project_root, "data", "raw", "WA_Fn-UseC_-HR-Employee-Attrition.csv")
        
        # chk file
        if not os.path.exists(default_path):
            raise HTTPException(status_code=404, detail=f"Default dataset not found at {default_path}")
        
        # load df
        df = pd.read_csv(default_path)
        
        # store
        _uploaded_dataset = df.copy()
        
        # calc stats
        total_rows = len(df)
        
        if 'Attrition' in df.columns:
            attrition_count = (df['Attrition'] == 'Yes').sum()
            attrition_rate = (attrition_count / total_rows * 100) if total_rows > 0 else 0
            retention_count = total_rows - attrition_count
            imbalance_ratio = retention_count / attrition_count if attrition_count > 0 else 0
            
            attrition_distribution = {
                "Left": round(attrition_rate, 1),
                "Stayed": round(100 - attrition_rate, 1)
            }
        else:
            attrition_rate = 0
            attrition_distribution = {"Left": 0, "Stayed": 0}
            imbalance_ratio = 0
        
        missing_values = df.isnull().sum().sum()
        total_values = df.size
        missing_percentage = (missing_values / total_values * 100) if total_values > 0 else 0
        
        display_data = df.head(100).fillna('-').to_dict('records')
        columns = df.columns.tolist()
        
        return {
            "success": True,
            "filename": "WA_Fn-UseC_-HR-Employee-Attrition.csv",
            "statistics": {
                "total_rows": f"{total_rows:,}",
                "attrition_rate": f"{attrition_rate:.1f}%",
                "missing_values": f"{missing_percentage:.1f}%",
                "imbalance_ratio": f"{imbalance_ratio:.1f} : 1" if imbalance_ratio > 0 else "N/A"
            },
            "attrition_distribution": attrition_distribution,
            "data": display_data,
            "columns": columns,
            "total_columns": len(columns)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading default dataset: {str(e)}")


@router.post("/train-models", response_model=TrainModelResponse)
async def train_models(request: TrainModelRequest = Body(...)) -> TrainModelResponse:
    global _uploaded_dataset
    
    try:
        # chk dataset loaded
        if _uploaded_dataset is None:
            raise HTTPException(
                status_code=400, 
                detail="No dataset loaded. Please upload a dataset first."
            )
        
        # validate models
        valid_models = {"XGBoost", "CatBoost", "RandomForest", "DecisionTree"}
        invalid_models = set(request.selected_models) - valid_models
        if invalid_models:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid models: {invalid_models}. Valid options: {valid_models}"
            )
        
        # validate paths
        valid_paths = {"A", "B"}
        invalid_paths = set(request.selected_paths) - valid_paths
        if invalid_paths:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid paths: {invalid_paths}. Valid options: {valid_paths}"
            )
        
        if not request.selected_models:
            raise HTTPException(
                status_code=400,
                detail="At least one model must be selected"
            )
        
        # init trainer
        print(f"🚀 Initializing ModelTrainer with dataset shape: {_uploaded_dataset.shape}")
        trainer = ModelTrainer(_uploaded_dataset)
        
        # train baseline
        print(f"📊 Training baseline models: {request.selected_models}")
        trainer.train_baseline(request.selected_models)
        
        # train path A if needed
        if "A" in request.selected_paths:
            print(f"⚖️ Training Path A (Weighted) for models: {request.selected_models}")
            trainer.train_path_a(request.selected_models)
        
        # train path B if needed
        if "B" in request.selected_paths:
            print(f"🔄 Training Path B (SMOTENC) for models: {request.selected_models}")
            trainer.train_path_b(request.selected_models)
        
        # get results summary
        summary = trainer.get_summary()
        
        return TrainModelResponse(
            success=True,
            message="Training completed successfully",
            best_accuracy=summary['best_accuracy'],
            best_f1=summary['best_f1'],
            best_auc=summary['best_auc'],
            best_recall=summary['best_recall'],
            all_results=summary['all_results']
        )
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error during training: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error during training: {str(e)}")


@router.post("/tune-model", response_model=TuneModelResponse)
async def tune_catboost_model() -> TuneModelResponse:
    global _uploaded_dataset
    
    try:
        # chk dataset
        if _uploaded_dataset is None:
            raise HTTPException(
                status_code=400,
                detail="No dataset uploaded. Please upload a dataset first."
            )
        
        # prep data
        df = _uploaded_dataset.copy()
        target_col = 'Attrition'
        
        X = df.drop(columns=[target_col])
        y = df[target_col].replace({'Yes': 1, 'No': 0})
        
        cat_cols = X.select_dtypes(include=['object', 'category']).columns.tolist()
        num_cols = X.select_dtypes(include=['int64', 'float64']).columns.tolist()
        
        # split data
        from sklearn.model_selection import train_test_split
        RANDOM_STATE = 42
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, stratify=y, random_state=RANDOM_STATE
        )
        
        # train catboost w/ weights
        model_w = CatBoostClassifier(
            random_state=RANDOM_STATE,
            verbose=0,
            cat_features=cat_cols,
            class_weights=[1, (y_train.value_counts()[0] / y_train.value_counts()[1])],
            depth=5,
            learning_rate=0.05,
            l2_leaf_reg=1,
            iterations=200
        )
        model_w.fit(X_train, y_train)
        y_prob_best = model_w.predict_proba(X_test)[:, 1]
        
        # optimize threshold
        thresholds = np.arange(0.1, 0.9, 0.05)
        records = []
        
        def evaluate_predictions(y_true, y_prob, threshold=0.5):
            y_pred = (y_prob >= threshold).astype(int)
            return {
                'Accuracy': accuracy_score(y_true, y_pred),
                'Precision': precision_score(y_true, y_pred, zero_division=0),
                'Recall': recall_score(y_true, y_pred, zero_division=0),
                'F1': f1_score(y_true, y_pred, zero_division=0),
                'AUC': roc_auc_score(y_true, y_prob) if len(np.unique(y_true)) > 1 else float('nan'),
                'threshold': threshold
            }
        
        for t in thresholds:
            m = evaluate_predictions(y_test, y_prob_best, threshold=t)
            records.append(m)
        
        thr_df = pd.DataFrame(records)
        best_thr = thr_df.loc[thr_df['F1'].idxmax()]
        best_threshold = best_thr['threshold']
        
        # final eval w/ best thr
        y_pred_final = (y_prob_best >= best_threshold).astype(int)
        
        final_metrics = {
            'Threshold': best_threshold,
            'Accuracy': accuracy_score(y_test, y_pred_final),
            'Precision': precision_score(y_test, y_pred_final, zero_division=0),
            'Recall': recall_score(y_test, y_pred_final, zero_division=0),
            'F1': f1_score(y_test, y_pred_final, zero_division=0),
            'AUC': roc_auc_score(y_test, y_prob_best)
        }
        
        # Train compact model with top 15 features
        top_features = [
            'JobRole', 'OverTime', 'Age', 'NumCompaniesWorked', 'DailyRate',
            'BusinessTravel', 'EnvironmentSatisfaction', 'StockOptionLevel',
            'YearsWithCurrManager', 'TotalWorkingYears', 'JobInvolvement',
            'JobSatisfaction', 'MonthlyIncome', 'WorkLifeBalance', 'RelationshipSatisfaction'
        ]
        
        X_train_top = X_train[top_features]
        X_test_top = X_test[top_features]
        
        compact_model = CatBoostClassifier(
            random_state=42,
            verbose=0,
            cat_features=[c for c in top_features if c in cat_cols],
            class_weights=[1, (y_train.value_counts()[0] / y_train.value_counts()[1])],
            depth=5,
            learning_rate=0.05,
            l2_leaf_reg=1,
            iterations=200
        )
        
        compact_model.fit(X_train_top, y_train)
        y_prob_top = compact_model.predict_proba(X_test_top)[:, 1]
        
        # eval compact (just for info)
        metrics_top = evaluate_predictions(y_test, y_prob_top)
        
        # find best thr for compact
        thresholds_top = np.arange(0.1, 0.9, 0.05)
        records_top = [evaluate_predictions(y_test, y_prob_top, t) for t in thresholds_top]
        thr_df_top = pd.DataFrame(records_top)
        
        best_row_compact = thr_df_top.loc[(thr_df_top['F1'] - 0.5).abs().idxmin()]
        
        # save compact mdl
        backend_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        project_root = os.path.dirname(backend_dir)
        tuned_model_dir = os.path.join(project_root, "models", "tunedModel")
        os.makedirs(tuned_model_dir, exist_ok=True)
        
        model_path = os.path.join(tuned_model_dir, "compact_catboost_model.pkl")
        joblib.dump(compact_model, model_path)
        
        # save thr for prediction
        threshold_path = os.path.join(tuned_model_dir, "threshold.txt")
        with open(threshold_path, 'w') as f:
            f.write(str(best_threshold))
        
        # return full mdl metrics
        return TuneModelResponse(
            success=True,
            message="Model tuned successfully and compact model saved",
            tuned_result=TunedModelResult(
                model="CatBoost",
                path="A (Tuned)",
                best_threshold=float(best_threshold),
                accuracy=float(final_metrics['Accuracy']),
                precision=float(final_metrics['Precision']),
                recall=float(final_metrics['Recall']),
                f1=float(final_metrics['F1']),
                auc=float(final_metrics['AUC']),
                compact_model_saved=True
            )
        )
        
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error during model tuning: {str(e)}")


@router.post("/predict", response_model=PredictionResponse)
async def predict_attrition(request: PredictionRequest):
    try:
        import shap
        
        # load tuned mdl
        backend_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        project_root = os.path.dirname(backend_dir)
        model_path = os.path.join(project_root, "models", "tunedModel", "compact_catboost_model.pkl")
        
        if not os.path.exists(model_path):
            raise HTTPException(
                status_code=404, 
                detail="Compact model not found. Please tune the model first in the Report page."
            )
        
        model = joblib.load(model_path)
        
        # load thr if avail
        tuned_model_str = None
        try:
            # try get thr from file
            threshold = 0.5  # dfault
            
            # in prod use cfg file or db
            threshold_file = os.path.join(project_root, "models", "tunedModel", "threshold.txt")
            if os.path.exists(threshold_file):
                with open(threshold_file, 'r') as f:
                    threshold = float(f.read().strip())
        except:
            threshold = 0.5
        
        # prep input
        input_data = pd.DataFrame([{
            'JobRole': request.JobRole,
            'OverTime': request.OverTime,
            'Age': request.Age,
            'NumCompaniesWorked': request.NumCompaniesWorked,
            'DailyRate': request.DailyRate,
            'BusinessTravel': request.BusinessTravel,
            'EnvironmentSatisfaction': request.EnvironmentSatisfaction,
            'StockOptionLevel': request.StockOptionLevel,
            'YearsWithCurrManager': request.YearsWithCurrManager,
            'TotalWorkingYears': request.TotalWorkingYears,
            'JobInvolvement': request.JobInvolvement,
            'JobSatisfaction': request.JobSatisfaction,
            'MonthlyIncome': request.MonthlyIncome,
            'WorkLifeBalance': request.WorkLifeBalance,
            'RelationshipSatisfaction': request.RelationshipSatisfaction
        }])
        
        # get pred prob
        probability = model.predict_proba(input_data)[0, 1]
        
        # apply thr
        prediction = 1 if probability >= threshold else 0
        
        # calc confidence & risk lvl
        confidence = abs(probability - 0.5) * 2  # scale 0-1
        
        if probability < 0.3:
            risk_level = "Low"
        elif probability < 0.6:
            risk_level = "Medium"
        else:
            risk_level = "High"
        
        # calc SHAP vals
        explainer = shap.TreeExplainer(model)
        shap_values_array = explainer.shap_values(input_data)
        
        # binary classif might return list
        if isinstance(shap_values_array, list):
            shap_values_array = shap_values_array[1]  # use class 1
        
        # create shap list
        feature_names = input_data.columns.tolist()
        shap_list = []
        
        for i, feature in enumerate(feature_names):
            shap_list.append(ShapValue(
                feature=feature,
                value=float(shap_values_array[0][i])
            ))
        
        # sort by abs val
        shap_list.sort(key=lambda x: abs(x.value), reverse=True)
        
        return PredictionResponse(
            success=True,
            prediction=int(prediction),
            probability=float(probability),
            confidence=float(confidence),
            risk_level=risk_level,
            shap_values=shap_list,
            threshold=float(threshold)
        )
        
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error during prediction: {str(e)}")

