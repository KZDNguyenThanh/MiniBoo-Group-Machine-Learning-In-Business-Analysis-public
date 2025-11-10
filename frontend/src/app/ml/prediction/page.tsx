"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function PredictionPage() {
  const [prediction, setPrediction] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  // Cho phép scroll khi có prediction
  useEffect(() => {
    if (prediction && resultRef.current) {
      resultRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [prediction]);

  const handlePredict = async () => {
    setLoading(true);
    setError(null);
    setPrediction(null);

    try {
      const res = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: 28,
          department: "Research & Development",
          income: 2500,
          overtime: "Yes",
        }),
      });

      if (!res.ok) throw new Error("API request failed");

      const data = await res.json();

      // Giả lập độ trễ để thấy loading rõ hơn
      setTimeout(() => {
        setPrediction(data);
        setLoading(false);
      }, 1000);
    } catch (err: any) {
      setError("❌ Unable to fetch prediction result.");
      console.error("Prediction error:", err);
      setLoading(false);
    }
  };

  return (
    <main className="flex flex-col items-center w-full h-[calc(100vh-4rem)] overflow-y-auto p-6">
      {/* Header */}
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">
        Prediction & Explainability
      </h2>

      {/* Input Form */}
      <div className="w-full max-w-5xl">
        <Card className="shadow-md border rounded-2xl">
          <CardContent className="grid grid-cols-2 gap-6 p-6">
            <div>
              <label className="font-medium text-gray-700">Age</label>
              <input
                className="w-full p-2 mt-1 rounded-xl bg-gray-50 border"
                placeholder="28"
              />
            </div>
            <div>
              <label className="font-medium text-gray-700">Department</label>
              <select className="w-full p-2 mt-1 rounded-xl bg-gray-50 border">
                <option>Research & Development</option>
                <option>Sales</option>
                <option>Human Resources</option>
              </select>
            </div>
            <div>
              <label className="font-medium text-gray-700">
                Monthly Income ($)
              </label>
              <input
                className="w-full p-2 mt-1 rounded-xl bg-gray-50 border"
                placeholder="2500"
              />
            </div>
            <div>
              <label className="font-medium text-gray-700">Overtime</label>
              <select className="w-full p-2 mt-1 rounded-xl bg-gray-50 border">
                <option>Yes</option>
                <option>No</option>
              </select>
            </div>
          </CardContent>

          <div className="flex justify-center pb-6">
            <Button
              onClick={handlePredict}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl transition-all flex items-center space-x-2"
            >
              {loading && (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              )}
              <span>
                {loading ? "Predicting..." : "Predict Attrition Risk"}
              </span>
            </Button>
          </div>
        </Card>
      </div>

      {/* Error message */}
      {error && (
        <div className="text-center text-red-600 bg-red-50 py-2 px-4 mt-4 rounded-xl border border-red-200">
          {error}
        </div>
      )}

      {/* Loading message */}
      {loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-8 text-gray-600 flex flex-col items-center"
        >
          <div className="w-10 h-10 border-4 border-blue-300 border-t-transparent rounded-full animate-spin mb-3"></div>
          <p>Running model and preparing insights...</p>
        </motion.div>
      )}

      {/* Result Section */}
      <AnimatePresence>
        {prediction && (
          <motion.div
            ref={resultRef}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-5xl mt-8 flex flex-col space-y-6 pb-10"
          >
            {/* Prediction Result */}
            <Card className="bg-red-50 border-red-200 shadow-md rounded-2xl p-6">
              <CardHeader>
                <h3 className="text-lg font-semibold text-gray-800">
                  Prediction Result
                </h3>
              </CardHeader>
              <CardContent className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="text-5xl font-bold text-red-600">
                    {(prediction.riskScore * 100).toFixed(0)}%
                  </div>
                  <div>
                    <p className="font-medium text-red-700">
                      {prediction.riskLevel} Risk
                    </p>
                    <div className="flex items-center text-gray-600 mt-1">
                      <AlertTriangle className="w-4 h-4 mr-1 text-red-500" />
                      <span>
                        This employee has a{" "}
                        {prediction.riskLevel.toLowerCase()} risk of leaving.
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <span className="px-2 py-1 text-sm bg-blue-100 text-blue-800 rounded-lg">
                    {prediction.model}
                  </span>
                  <span className="px-2 py-1 text-sm bg-gray-100 text-gray-700 rounded-lg">
                    F1: {prediction.metrics.f1}
                  </span>
                  <span className="px-2 py-1 text-sm bg-gray-100 text-gray-700 rounded-lg">
                    AUC: {prediction.metrics.auc}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Local SHAP Explanation */}
            <Card className="shadow-md rounded-2xl border">
              <CardHeader>
                <h3 className="text-lg font-semibold text-gray-800">
                  Local SHAP Explanation
                </h3>
                <p className="text-sm text-gray-500">
                  How each feature contributes to this prediction
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                {prediction.shapValues.map((item: any, idx: number) => (
                  <div
                    key={idx}
                    className={`rounded-lg p-2 flex justify-between ${
                      item.value > 0 ? "bg-red-100" : "bg-blue-50"
                    }`}
                  >
                    <span>{item.feature}</span>
                    <span
                      className={`${
                        item.value > 0 ? "text-red-600" : "text-blue-600"
                      }`}
                    >
                      {item.value > 0 ? "+" : ""}
                      {item.value.toFixed(2)}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Insights & Suggested Actions */}
            <Card className="bg-yellow-50 border-yellow-200 shadow-sm rounded-2xl">
              <CardHeader>
                <h3 className="text-lg font-semibold text-yellow-800">
                  Insights & Suggested Actions
                </h3>
                <p className="text-sm text-yellow-700">
                  Recommended interventions to reduce attrition risk
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                {prediction.insights.map((item: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-3 bg-white rounded-xl shadow-sm border border-yellow-100"
                  >
                    <p className="font-semibold text-yellow-800">
                      {idx + 1}. {item.title}
                    </p>
                    <p className="text-sm text-gray-700">{item.detail}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
