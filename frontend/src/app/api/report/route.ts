import { NextResponse } from "next/server";

export async function GET() {
  const fakeReport = {
    best_model: "CatBoost (Weighted)",
    metrics: {
      accuracy: 0.89,
      f1: 0.79,
      auc: 0.91,
      runtime: 2.3,
    },
    models: [
      { name: "CatBoost", path: "Weighted", accuracy: 89, precision: 76, recall: 82, f1: 79, auc: 91, runtime: 2.3, best: true },
      { name: "XGBoost", path: "Weighted", accuracy: 87, precision: 74, recall: 79, f1: 76, auc: 89, runtime: 1.8 },
      { name: "Random Forest", path: "SMOTE-NC", accuracy: 85, precision: 71, recall: 80, f1: 75, auc: 87, runtime: 3.1 },
      { name: "CatBoost", path: "SMOTE-NC", accuracy: 86, precision: 73, recall: 78, f1: 75, auc: 88, runtime: 2.5 },
      { name: "Decision Tree", path: "Weighted", accuracy: 84, precision: 62, recall: 75, f1: 70, auc: 85, runtime: 1.7 },
      { name: "XGBoost", path: "ADASYN", accuracy: 84, precision: 70, recall: 77, f1: 73, auc: 86, runtime: 2.1 },
    ],
    insights: [
      {
        title: "Best Overall Performance",
        detail:
          "CatBoost with Weighted training achieves the highest F1 score (0.79) and AUC (0.91), making it the most reliable model for identifying potential attrition cases.",
      },
      {
        title: "Training Path Analysis",
        detail:
          "Weighted training consistently outperforms SMOTE-NC and ADASYN across all models, suggesting that class imbalance is better handled through weighted adjustment.",
      },
      {
        title: "Deployment Recommendation",
        detail:
          "Deploy CatBoost (Weighted) for production use. Retrain quarterly with new HR data to maintain accuracy.",
      },
    ],
  };

  return NextResponse.json(fakeReport);
}
