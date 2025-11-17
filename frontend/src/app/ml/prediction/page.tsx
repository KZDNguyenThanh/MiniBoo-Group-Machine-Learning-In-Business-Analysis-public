"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle, Loader2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from "recharts";

interface ShapValue {
  feature: string;
  value: number;
}

interface PredictionResult {
  success: boolean;
  prediction: number;
  probability: number;
  confidence: number;
  risk_level: string;
  shap_values: ShapValue[];
  threshold: number;
}

interface FormData {
  JobRole: string;
  OverTime: string;
  Age: number;
  NumCompaniesWorked: number;
  DailyRate: number;
  BusinessTravel: string;
  EnvironmentSatisfaction: number;
  StockOptionLevel: number;
  YearsWithCurrManager: number;
  TotalWorkingYears: number;
  JobInvolvement: number;
  JobSatisfaction: number;
  MonthlyIncome: number;
  WorkLifeBalance: number;
  RelationshipSatisfaction: number;
}

export default function PredictionPage() {
  const [formData, setFormData] = useState<FormData>({
    JobRole: "Sales Executive",
    OverTime: "Yes",
    Age: 35,
    NumCompaniesWorked: 3,
    DailyRate: 800,
    BusinessTravel: "Travel_Rarely",
    EnvironmentSatisfaction: 3,
    StockOptionLevel: 1,
    YearsWithCurrManager: 5,
    TotalWorkingYears: 10,
    JobInvolvement: 3,
    JobSatisfaction: 4,
    MonthlyIncome: 5000,
    WorkLifeBalance: 3,
    RelationshipSatisfaction: 4
  });

  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (prediction && resultRef.current) {
      resultRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [prediction]);

  const handleInputChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNumberChange = (field: keyof FormData, value: string) => {
    const parsed = parseInt(value);
    setFormData(prev => ({ ...prev, [field]: isNaN(parsed) ? 0 : parsed }));
  };

  const handlePredict = async () => {
    setLoading(true);
    setError(null);
    setPrediction(null);

    try {
      const res = await fetch("http://localhost:8000/api/ml/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.detail || "Prediction failed");
      }

      const data = await res.json();
      setPrediction(data);
      setLoading(false);
    } catch (err: any) {
      setError(err.message || "Unable to fetch prediction result.");
      console.error("Prediction error:", err);
      setLoading(false);
    }
  };

  return (
    <main className="flex flex-col items-center w-full h-[calc(100vh-4rem)] overflow-y-auto p-6">
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">
        Prediction & Explainability
      </h2>

      {/* Input Form */}
      <div className="w-full max-w-5xl">
        <Card className="shadow-md border rounded-2xl">
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-800">Employee Information</h3>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-6 p-6">
            <div>
              <label className="font-medium text-gray-700">Job Role</label>
              <p className="text-xs text-gray-500 mb-1">Employee's current position in the company</p>
              <select 
                value={formData.JobRole}
                onChange={(e) => handleInputChange('JobRole', e.target.value)}
                className="w-full p-2 mt-1 rounded-xl bg-gray-50 border"
              >
                <option>Sales Executive</option>
                <option>Research Scientist</option>
                <option>Laboratory Technician</option>
                <option>Manufacturing Director</option>
                <option>Healthcare Representative</option>
                <option>Manager</option>
                <option>Sales Representative</option>
                <option>Research Director</option>
                <option>Human Resources</option>
              </select>
            </div>
            
            <div>
              <label className="font-medium text-gray-700">Over Time</label>
              <p className="text-xs text-gray-500 mb-1">Does employee work overtime? (Yes/No)</p>
              <select 
                value={formData.OverTime}
                onChange={(e) => handleInputChange('OverTime', e.target.value)}
                className="w-full p-2 mt-1 rounded-xl bg-gray-50 border"
              >
                <option>Yes</option>
                <option>No</option>
              </select>
            </div>
            
            <div>
              <label className="font-medium text-gray-700">Age</label>
              <p className="text-xs text-gray-500 mb-1">Employee's age in years (18-65)</p>
              <input
                type="number"
                value={formData.Age}
                onChange={(e) => handleNumberChange('Age', e.target.value)}
                className="w-full p-2 mt-1 rounded-xl bg-gray-50 border"
                min="18"
                max="65"
              />
            </div>
            
            <div>
              <label className="font-medium text-gray-700">Num Companies Worked</label>
              <p className="text-xs text-gray-500 mb-1">Total number of companies worked at (0-10)</p>
              <input
                type="number"
                value={formData.NumCompaniesWorked}
                onChange={(e) => handleNumberChange('NumCompaniesWorked', e.target.value)}
                className="w-full p-2 mt-1 rounded-xl bg-gray-50 border"
                min="0"
                max="10"
              />
            </div>
            
            <div>
              <label className="font-medium text-gray-700">Daily Rate</label>
              <p className="text-xs text-gray-500 mb-1">Daily salary rate in dollars (100-1500)</p>
              <input
                type="number"
                value={formData.DailyRate}
                onChange={(e) => handleNumberChange('DailyRate', e.target.value)}
                className="w-full p-2 mt-1 rounded-xl bg-gray-50 border"
                min="100"
                max="1500"
              />
            </div>
            
            <div>
              <label className="font-medium text-gray-700">Business Travel</label>
              <p className="text-xs text-gray-500 mb-1">Frequency of business travel</p>
              <select 
                value={formData.BusinessTravel}
                onChange={(e) => handleInputChange('BusinessTravel', e.target.value)}
                className="w-full p-2 mt-1 rounded-xl bg-gray-50 border"
              >
                <option>Travel_Rarely</option>
                <option>Travel_Frequently</option>
                <option>Non-Travel</option>
              </select>
            </div>
            
            <div>
              <label className="font-medium text-gray-700">Environment Satisfaction</label>
              <p className="text-xs text-gray-500 mb-1">Work environment satisfaction: 1=Low, 4=High</p>
              <select 
                value={formData.EnvironmentSatisfaction}
                onChange={(e) => handleInputChange('EnvironmentSatisfaction', parseInt(e.target.value))}
                className="w-full p-2 mt-1 rounded-xl bg-gray-50 border"
              >
                <option value={1}>1 - Low</option>
                <option value={2}>2 - Medium</option>
                <option value={3}>3 - High</option>
                <option value={4}>4 - Very High</option>
              </select>
            </div>
            
            <div>
              <label className="font-medium text-gray-700">Stock Option Level</label>
              <p className="text-xs text-gray-500 mb-1">Stock option level: 0=None, 3=Maximum</p>
              <select 
                value={formData.StockOptionLevel}
                onChange={(e) => handleInputChange('StockOptionLevel', parseInt(e.target.value))}
                className="w-full p-2 mt-1 rounded-xl bg-gray-50 border"
              >
                <option value={0}>0 - None</option>
                <option value={1}>1 - Low</option>
                <option value={2}>2 - Medium</option>
                <option value={3}>3 - High</option>
              </select>
            </div>
            
            <div>
              <label className="font-medium text-gray-700">Years With Curr Manager</label>
              <p className="text-xs text-gray-500 mb-1">Years working under current manager (0-20)</p>
              <input
                type="number"
                value={formData.YearsWithCurrManager}
                onChange={(e) => handleNumberChange('YearsWithCurrManager', e.target.value)}
                className="w-full p-2 mt-1 rounded-xl bg-gray-50 border"
                min="0"
                max="20"
              />
            </div>
            
            <div>
              <label className="font-medium text-gray-700">Total Working Years</label>
              <p className="text-xs text-gray-500 mb-1">Total years of professional experience (0-40)</p>
              <input
                type="number"
                value={formData.TotalWorkingYears}
                onChange={(e) => handleNumberChange('TotalWorkingYears', e.target.value)}
                className="w-full p-2 mt-1 rounded-xl bg-gray-50 border"
                min="0"
                max="40"
              />
            </div>
            
            <div>
              <label className="font-medium text-gray-700">Job Involvement</label>
              <p className="text-xs text-gray-500 mb-1">Job involvement level: 1=Low, 4=High</p>
              <select 
                value={formData.JobInvolvement}
                onChange={(e) => handleInputChange('JobInvolvement', parseInt(e.target.value))}
                className="w-full p-2 mt-1 rounded-xl bg-gray-50 border"
              >
                <option value={1}>1 - Low</option>
                <option value={2}>2 - Medium</option>
                <option value={3}>3 - High</option>
                <option value={4}>4 - Very High</option>
              </select>
            </div>
            
            <div>
              <label className="font-medium text-gray-700">Job Satisfaction</label>
              <p className="text-xs text-gray-500 mb-1">Overall job satisfaction: 1=Low, 4=High</p>
              <select 
                value={formData.JobSatisfaction}
                onChange={(e) => handleInputChange('JobSatisfaction', parseInt(e.target.value))}
                className="w-full p-2 mt-1 rounded-xl bg-gray-50 border"
              >
                <option value={1}>1 - Low</option>
                <option value={2}>2 - Medium</option>
                <option value={3}>3 - High</option>
                <option value={4}>4 - Very High</option>
              </select>
            </div>
            
            <div>
              <label className="font-medium text-gray-700">Monthly Income ($)</label>
              <p className="text-xs text-gray-500 mb-1">Monthly salary in dollars (1000-20000)</p>
              <input
                type="number"
                value={formData.MonthlyIncome}
                onChange={(e) => handleNumberChange('MonthlyIncome', e.target.value)}
                className="w-full p-2 mt-1 rounded-xl bg-gray-50 border"
                min="1000"
                max="20000"
              />
            </div>
            
            <div>
              <label className="font-medium text-gray-700">Work Life Balance</label>
              <p className="text-xs text-gray-500 mb-1">Work-life balance rating: 1=Bad, 4=Best</p>
              <select 
                value={formData.WorkLifeBalance}
                onChange={(e) => handleInputChange('WorkLifeBalance', parseInt(e.target.value))}
                className="w-full p-2 mt-1 rounded-xl bg-gray-50 border"
              >
                <option value={1}>1 - Bad</option>
                <option value={2}>2 - Good</option>
                <option value={3}>3 - Better</option>
                <option value={4}>4 - Best</option>
              </select>
            </div>
            
            <div>
              <label className="font-medium text-gray-700">Relationship Satisfaction</label>
              <p className="text-xs text-gray-500 mb-1">Relationship satisfaction: 1=Low, 4=High</p>
              <select 
                value={formData.RelationshipSatisfaction}
                onChange={(e) => handleInputChange('RelationshipSatisfaction', parseInt(e.target.value))}
                className="w-full p-2 mt-1 rounded-xl bg-gray-50 border"
              >
                <option value={1}>1 - Low</option>
                <option value={2}>2 - Medium</option>
                <option value={3}>3 - High</option>
                <option value={4}>4 - Very High</option>
              </select>
            </div>
          </CardContent>

          <div className="flex justify-center pb-6">
            <Button
              onClick={handlePredict}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-xl transition-all flex items-center space-x-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Predicting...</span>
                </>
              ) : (
                <span>Predict Attrition Risk</span>
              )}
            </Button>
          </div>
        </Card>
      </div>

      {/* Error message */}
      {error && (
        <div className="w-full max-w-5xl mt-4">
          <div className="text-center text-red-600 bg-red-50 py-3 px-4 rounded-xl border border-red-200 flex items-center justify-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            {error}
          </div>
        </div>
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
            <Card className={`${
              prediction.prediction === 1 ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'
            } shadow-md rounded-2xl`}>
              <CardHeader>
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  {prediction.prediction === 1 ? (
                    <>
                      <AlertTriangle className="w-6 h-6 text-red-600" />
                      Prediction Result: High Risk of Attrition
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-6 h-6 text-green-600" />
                      Prediction Result: Low Risk of Attrition
                    </>
                  )}
                </h3>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-4 rounded-xl border">
                    <p className="text-sm text-gray-600 mb-1">Attrition Probability</p>
                    <p className={`text-3xl font-bold ${
                      prediction.probability > 0.6 ? 'text-red-600' : 
                      prediction.probability > 0.3 ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {(prediction.probability * 100).toFixed(1)}%
                    </p>
                  </div>
                  
                  <div className="bg-white p-4 rounded-xl border">
                    <p className="text-sm text-gray-600 mb-1">Confidence Score</p>
                    <p className="text-3xl font-bold text-blue-600">
                      {(prediction.confidence * 100).toFixed(1)}%
                    </p>
                  </div>
                  
                  <div className="bg-white p-4 rounded-xl border">
                    <p className="text-sm text-gray-600 mb-1">Risk Level</p>
                    <p className={`text-2xl font-bold ${
                      prediction.risk_level === 'High' ? 'text-red-600' :
                      prediction.risk_level === 'Medium' ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {prediction.risk_level}
                    </p>
                  </div>
                  
                  <div className="bg-white p-4 rounded-xl border">
                    <p className="text-sm text-gray-600 mb-1">Decision Threshold</p>
                    <p className="text-2xl font-bold text-gray-700">
                      {(prediction.threshold * 100).toFixed(0)}%
                    </p>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border mt-4">
                  <p className="text-sm text-gray-700">
                    {prediction.prediction === 1 ? (
                      <>
                        <b>Warning:</b> This employee shows a high likelihood of leaving the company. 
                        Consider reviewing their satisfaction levels, work conditions, and career development opportunities.
                      </>
                    ) : (
                      <>
                        <b>Good News:</b> This employee shows strong retention indicators. 
                        Continue maintaining positive work environment and engagement strategies.
                      </>
                    )}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* SHAP Explanation */}
            <Card className="shadow-md rounded-2xl border">
              <CardHeader>
                <h3 className="text-lg font-semibold text-gray-800">Local SHAP Explanation</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Feature contributions to the prediction (sorted by importance)
                </p>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={500}>
                  <BarChart 
                    data={prediction.shap_values}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 120, bottom: 5 }}
                  >
                    <XAxis type="number" />
                    <YAxis 
                      dataKey="feature" 
                      type="category" 
                      width={110}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip 
                      formatter={(value: any) => value.toFixed(4)}
                      labelStyle={{ color: '#000' }}
                    />
                    <ReferenceLine x={0} stroke="#000" strokeWidth={2} />
                    <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                      {prediction.shap_values.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.value > 0 ? '#ef4444' : '#3b82f6'} 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                
                <div className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-200">
                  <p className="text-sm text-gray-700">
                    <b>How to interpret:</b> Red bars push the prediction towards <b>attrition</b> (leaving), 
                    while blue bars push towards <b>retention</b> (staying). Longer bars indicate stronger influence.
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
