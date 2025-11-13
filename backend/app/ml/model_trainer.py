import numpy as np
import pandas as pd
from collections import Counter
from typing import Dict, List, Any, Tuple

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score

from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from catboost import CatBoostClassifier
from imblearn.over_sampling import SMOTENC

import warnings
warnings.filterwarnings("ignore")


class ModelTrainer:
    
    RANDOM_STATE = 42
    
    def __init__(self, df: pd.DataFrame):
        self.df_raw = df.copy()
        self.df = df.copy()
        self.target_col = 'Attrition'
        
        # prep features & target
        self.X = self.df.drop(columns=[self.target_col])
        self.y = self.df[self.target_col].replace({'Yes': 1, 'No': 0})
        
        # identify col types
        self.cat_cols = self.X.select_dtypes(include=['object', 'category']).columns.tolist()
        self.num_cols = self.X.select_dtypes(include=['int64', 'float64']).columns.tolist()
        
        # train test split
        self.X_train, self.X_test, self.y_train, self.y_test = train_test_split(
            self.X, self.y, test_size=0.2, stratify=self.y, random_state=self.RANDOM_STATE
        )
        
        # preprocessor
        self.preprocessor = ColumnTransformer([
            ('cat', OneHotEncoder(handle_unknown='ignore'), self.cat_cols),
            ('num', StandardScaler(), self.num_cols)
        ])
        
        # results store
        self.results = []
    
    def _get_model(self, model_name: str):
        """get model by name"""
        models = {
            'DecisionTree': DecisionTreeClassifier(random_state=self.RANDOM_STATE),
            'RandomForest': RandomForestClassifier(random_state=self.RANDOM_STATE),
            'XGBoost': XGBClassifier(
                random_state=self.RANDOM_STATE, 
                eval_metric='logloss', 
                use_label_encoder=False
            ),
            'CatBoost': CatBoostClassifier(
                random_state=self.RANDOM_STATE, 
                verbose=0, 
                cat_features=self.cat_cols,
                depth=5,
                learning_rate=0.05,
                l2_leaf_reg=1,
                iterations=200
            )
        }
        return models.get(model_name)
    
    def evaluate_predictions(self, y_true, y_prob, threshold=0.5) -> Dict[str, float]:
        y_pred = (y_prob >= threshold).astype(int)
        return {
            'Accuracy': accuracy_score(y_true, y_pred),
            'Precision': precision_score(y_true, y_pred, pos_label=1, zero_division=0),
            'Recall': recall_score(y_true, y_pred, pos_label=1, zero_division=0),
            'F1': f1_score(y_true, y_pred, pos_label=1, zero_division=0),
            'AUC': roc_auc_score(y_true, y_prob) if len(np.unique(y_true)) > 1 else float('nan'),
            'threshold': threshold
        }
    
    def train_baseline(self, selected_models: List[str]) -> List[Dict[str, Any]]:
        baseline_results = []
        
        for name in selected_models:
            print(f"🔹 Training Baseline {name}...")
            
            model = self._get_model(name)
            
            if name == "CatBoost":
                # catboost handles cat features
                model.fit(self.X_train, self.y_train)
                y_prob = model.predict_proba(self.X_test)[:, 1]
            else:
                pipe = Pipeline(steps=[
                    ('preprocess', self.preprocessor),
                    ('model', model)
                ])
                pipe.fit(self.X_train, self.y_train)
                y_prob = pipe.predict_proba(self.X_test)[:, 1]
            
            metrics = self.evaluate_predictions(self.y_test, y_prob)
            metrics.update({'Model': name, 'Path': 'Baseline'})
            baseline_results.append(metrics)
            self.results.append(metrics)
        
        return baseline_results
    
    def train_path_a(self, selected_models: List[str]) -> List[Dict[str, Any]]:
        path_a_results = []
        
        for name in selected_models:
            print(f"🔸 Path A (Weighted) → {name}")
            
            model = self._get_model(name)
            
            if name == "CatBoost":
                # catboost w/ weights
                weight_ratio = self.y_train.value_counts()[0] / self.y_train.value_counts()[1]
                model_w = CatBoostClassifier(
                    random_state=self.RANDOM_STATE,
                    verbose=0,
                    cat_features=self.cat_cols,
                    class_weights=[1, weight_ratio],
                    depth=5,
                    learning_rate=0.05,
                    l2_leaf_reg=1,
                    iterations=200
                )
                model_w.fit(self.X_train, self.y_train)
                y_prob = model_w.predict_proba(self.X_test)[:, 1]
            else:
                # other models w/ balanced weights
                model_w = model.__class__(**model.get_params())
                model_w.set_params(class_weight='balanced')
                pipe_w = Pipeline(steps=[
                    ('preprocess', self.preprocessor), 
                    ('model', model_w)
                ])
                pipe_w.fit(self.X_train, self.y_train)
                y_prob = pipe_w.predict_proba(self.X_test)[:, 1]
            
            metrics = self.evaluate_predictions(self.y_test, y_prob)
            metrics.update({'Model': name, 'Path': 'A (Weight)'})
            path_a_results.append(metrics)
            self.results.append(metrics)
        
        return path_a_results
    
    def train_path_b(self, selected_models: List[str]) -> List[Dict[str, Any]]:
        # apply smotenc
        cat_idx = [self.X_train.columns.get_loc(c) for c in self.cat_cols]
        smote = SMOTENC(categorical_features=cat_idx, random_state=self.RANDOM_STATE)
        X_res, y_res = smote.fit_resample(self.X_train, self.y_train)
        print(f"✅ After SMOTENC: {Counter(y_res)}")
        
        path_b_results = []
        
        for name in selected_models:
            print(f"🔹 Path B (SMOTENC) → {name}")
            
            model = self._get_model(name)
            
            if name == "CatBoost":
                model_b = CatBoostClassifier(
                    random_state=self.RANDOM_STATE, 
                    verbose=0, 
                    cat_features=self.cat_cols,
                    depth=5,
                    learning_rate=0.05,
                    l2_leaf_reg=1,
                    iterations=200
                )
                model_b.fit(X_res, y_res)
                y_prob = model_b.predict_proba(self.X_test)[:, 1]
            else:
                pipe_b = Pipeline(steps=[
                    ('preprocess', self.preprocessor), 
                    ('model', model)
                ])
                pipe_b.fit(X_res, y_res)
                y_prob = pipe_b.predict_proba(self.X_test)[:, 1]
            
            metrics = self.evaluate_predictions(self.y_test, y_prob)
            metrics.update({'Model': name, 'Path': 'B (SMOTENC)'})
            path_b_results.append(metrics)
            self.results.append(metrics)
        
        return path_b_results
    
    def get_summary(self) -> Dict[str, Any]:
        if not self.results:
            return {}
        
        results_df = pd.DataFrame(self.results)
        
        # find best scores
        best_accuracy = results_df['Accuracy'].max()
        best_f1 = results_df['F1'].max()
        best_auc = results_df['AUC'].max()
        best_recall = results_df['Recall'].max()
        
        # find which mdl achieved best
        best_acc_model = results_df.loc[results_df['Accuracy'].idxmax()]
        best_f1_model = results_df.loc[results_df['F1'].idxmax()]
        best_auc_model = results_df.loc[results_df['AUC'].idxmax()]
        best_recall_model = results_df.loc[results_df['Recall'].idxmax()]
        
        return {
            'best_accuracy': {
                'score': round(best_accuracy, 4),
                'model': best_acc_model['Model'],
                'path': best_acc_model['Path']
            },
            'best_f1': {
                'score': round(best_f1, 4),
                'model': best_f1_model['Model'],
                'path': best_f1_model['Path']
            },
            'best_auc': {
                'score': round(best_auc, 4),
                'model': best_auc_model['Model'],
                'path': best_auc_model['Path']
            },
            'best_recall': {
                'score': round(best_recall, 4),
                'model': best_recall_model['Model'],
                'path': best_recall_model['Path']
            },
            'all_results': [
                {
                    'model': r['Model'],
                    'path': r['Path'],
                    'accuracy': round(r['Accuracy'], 4),
                    'precision': round(r['Precision'], 4),
                    'recall': round(r['Recall'], 4),
                    'f1': round(r['F1'], 4),
                    'auc': round(r['AUC'], 4)
                }
                for r in self.results
            ]
        }
