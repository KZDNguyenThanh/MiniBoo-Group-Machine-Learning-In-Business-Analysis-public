"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from "recharts";
import { Loader2 } from "lucide-react";

interface BestMetric {
  score: number;
  model: string;
  path: string;
}

interface ModelResult {
  model: string;
  path: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  auc: number;
}

interface TunedModelResult {
  model: string;
  path: string;
  best_threshold: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  auc: number;
  compact_model_saved: boolean;
}

interface TrainingResults {
  success: boolean;
  message: string;
  best_accuracy: BestMetric;
  best_f1: BestMetric;
  best_auc: BestMetric;
  best_recall: BestMetric;
  all_results: ModelResult[];
}

export default function ReportPage() {
  const router = useRouter();
  const [results, setResults] = useState<TrainingResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [tuning, setTuning] = useState(false);
  const [tunedModel, setTunedModel] = useState<TunedModelResult | null>(null);
  const [tuningProgress, setTuningProgress] = useState<string>("");

  useEffect(() => {
    // get saved results from session
    const storedResults = sessionStorage.getItem("training_results");
    if (storedResults) {
      try {
        const data = JSON.parse(storedResults);
        setResults(data);
      } catch (err) {
        console.error("Error parsing training results:", err);
      }
    }
    
    // load tuned mdl if exists
    const storedTunedModel = localStorage.getItem("tuned_model");
    if (storedResults && storedTunedModel) {
      try {
        const tunedData = JSON.parse(storedTunedModel);
        setTunedModel(tunedData);
      } catch (err) {
        console.error("Error parsing tuned model:", err);
      }
    }
    
    setLoading(false);
  }, []);

  const handleTuneModel = async () => {
    setTuning(true);
    setTuningProgress("Loading dataset...");
    
    try {
      // make sure dataset loaded in backend
      try {
        await fetch("http://localhost:8000/api/ml/default-dataset", {
          method: "GET",
        });
      } catch (reloadErr) {
        console.warn("Could not reload dataset, trying to proceed anyway:", reloadErr);
      }
      
      setTuningProgress("Training CatBoost model with weighted approach...");
      
      const response = await fetch("http://localhost:8000/api/ml/tune-model", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        
        // show user friendly error
        if (errorData.detail?.includes("No dataset uploaded")) {
          throw new Error("Please upload or load a dataset in Data Preprocessing page first, then train models before tuning.");
        }
        
        throw new Error(errorData.detail || "Tuning failed");
      }

      setTuningProgress("Optimizing threshold...");
      
      const data = await response.json();
      
      setTuningProgress("Saving compact model...");
      
      // save tuned mdl
      localStorage.setItem("tuned_model", JSON.stringify(data.tuned_result));
      setTunedModel(data.tuned_result);
      
      setTuningProgress("Tuning completed successfully!");
      
      // close after delay
      setTimeout(() => {
        setTuning(false);
        setTuningProgress("");
      }, 1500);
      
    } catch (err: any) {
      console.error("Tuning error:", err);
      alert(err.message || "An error occurred during tuning");
      setTuningProgress("");
    } finally {
      // wait until timeout done
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-600">
        <div className="w-10 h-10 border-4 border-blue-300 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p>Loading performance report...</p>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-500">
        <p className="text-lg mb-4">No training results available.</p>
        <p className="text-sm">Please train models first in the Model Training page.</p>
      </div>
    );
  }

  return (
    <main className="flex flex-col space-y-6 w-full max-w-7xl mx-auto p-6">
      <h2 className="text-2xl font-semibold text-gray-800">Model Performance Report</h2>
      <p className="text-gray-600">Comprehensive analysis of all trained models and their performance metrics.</p>

      {/* Top Metric Summary */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-green-50 border-green-200 rounded-2xl">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-green-700">{(results.best_accuracy.score * 100).toFixed(1)}%</p>
            <p className="text-sm text-gray-600 mt-1">Best Accuracy</p>
            <p className="text-xs mt-2 text-green-800 font-medium">{results.best_accuracy.model}</p>
            <p className="text-xs text-gray-500">{results.best_accuracy.path}</p>
          </CardContent>
        </Card>

        <Card className="bg-blue-50 border-blue-200 rounded-2xl">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-blue-700">{results.best_f1.score.toFixed(3)}</p>
            <p className="text-sm text-gray-600 mt-1">Best F1 Score</p>
            <p className="text-xs mt-2 text-blue-800 font-medium">{results.best_f1.model}</p>
            <p className="text-xs text-gray-500">{results.best_f1.path}</p>
          </CardContent>
        </Card>

        <Card className="bg-purple-50 border-purple-200 rounded-2xl">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-purple-700">{results.best_auc.score.toFixed(3)}</p>
            <p className="text-sm text-gray-600 mt-1">Best AUC</p>
            <p className="text-xs mt-2 text-purple-800 font-medium">{results.best_auc.model}</p>
            <p className="text-xs text-gray-500">{results.best_auc.path}</p>
          </CardContent>
        </Card>

        <Card className="bg-orange-50 border-orange-200 rounded-2xl">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-orange-700">{(results.best_recall.score * 100).toFixed(1)}%</p>
            <p className="text-sm text-gray-600 mt-1">Best Recall</p>
            <p className="text-xs mt-2 text-orange-800 font-medium">{results.best_recall.model}</p>
            <p className="text-xs text-gray-500">{results.best_recall.path}</p>
          </CardContent>
        </Card>
      </div>

      {/* Recommended Model */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="border-orange-300 bg-orange-50/30">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-orange-800 flex items-center gap-2">
                  <span>Recommended Model</span>
                  <span className="bg-orange-100 text-orange-700 text-xs px-2 py-0.5 rounded-md">Best Recall</span>
                </h3>
              </div>
              {/* Only show Tune button if best recall model is CatBoost Path A */}
              {results.best_recall.model === "CatBoost" && results.best_recall.path.includes("A") && (
                <Button
                  onClick={handleTuneModel}
                  disabled={tuning}
                  className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-4 py-2 rounded-lg shadow-md disabled:opacity-50"
                >
                  {tuning ? (
                    <>
                      <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>
                      Tuning...
                    </>
                  ) : (
                    "Tune Recommend Model"
                  )}
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="text-sm text-gray-700 space-y-3">
            <p>
              <b>{results.best_recall.model}</b> ({results.best_recall.path}) achieves the best Recall of <b>{(results.best_recall.score * 100).toFixed(1)}%</b>, 
              making it excellent at identifying employees at risk of leaving - minimizing false negatives.
            </p>
            {tunedModel && results.best_recall.model === "CatBoost" && results.best_recall.path.includes("A") && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <h4 className="font-semibold text-green-800 mb-2">Tuned Model Results</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-600">Model:</span> <b className="text-green-700">{tunedModel.model} (Tuned)</b>
                  </div>
                  <div>
                    <span className="text-gray-600">Best Threshold:</span> <b className="text-green-700">{tunedModel.best_threshold.toFixed(2)}</b>
                  </div>
                  <div>
                    <span className="text-gray-600">Accuracy:</span> <b className="text-green-700">{(tunedModel.accuracy * 100).toFixed(1)}%</b>
                  </div>
                  <div>
                    <span className="text-gray-600">Precision:</span> <b className="text-green-700">{(tunedModel.precision * 100).toFixed(1)}%</b>
                  </div>
                  <div>
                    <span className="text-gray-600">Recall:</span> <b className="text-green-700">{(tunedModel.recall * 100).toFixed(1)}%</b>
                  </div>
                  <div>
                    <span className="text-gray-600">F1 Score:</span> <b className="text-green-700">{tunedModel.f1.toFixed(3)}</b>
                  </div>
                  <div>
                    <span className="text-gray-600">AUC:</span> <b className="text-green-700">{tunedModel.auc.toFixed(3)}</b>
                  </div>
                  <div>
                    <span className="text-gray-600">Saved:</span> <b className="text-green-700">{tunedModel.compact_model_saved ? "Yes" : "No"}</b>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Model Comparison Table */}
      <Card className="rounded-2xl border shadow-sm">
        <CardHeader>
          <h3 className="text-lg font-semibold text-gray-800">Complete Model Comparison</h3>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm border-collapse">
            <thead className="text-gray-600 border-b bg-gray-50">
              <tr>
                <th className="text-left py-2 px-3">Model</th>
                <th>Path</th>
                <th>Accuracy</th>
                <th>Precision</th>
                <th>Recall</th>
                <th>F1</th>
                <th>AUC</th>
              </tr>
            </thead>
            <tbody>
              {results.all_results.map((m, i) => {
                const isBestRecall = m.recall === results.best_recall.score;
                return (
                  <tr key={i} className={`border-b ${isBestRecall ? "bg-orange-50 font-medium" : "hover:bg-gray-50"}`}>
                    <td className="py-2 px-3">
                      {m.model}{" "}
                      {isBestRecall && <span className="ml-1 text-xs bg-orange-200 text-orange-700 px-1.5 py-0.5 rounded">Best Recall</span>}
                    </td>
                    <td className="text-center">{m.path}</td>
                    <td className="text-center">{(m.accuracy * 100).toFixed(1)}%</td>
                    <td className="text-center">{(m.precision * 100).toFixed(1)}%</td>
                    <td className="text-center">{(m.recall * 100).toFixed(1)}%</td>
                    <td className="text-center">{m.f1.toFixed(3)}</td>
                    <td className="text-center">{m.auc.toFixed(3)}</td>
                  </tr>
                );
              })}
              {tunedModel && (
                <tr className="border-b bg-green-50 font-medium">
                  <td className="py-2 px-3">
                    {tunedModel.model}{" "}
                    <span className="ml-1 text-xs bg-green-200 text-green-700 px-1.5 py-0.5 rounded">Tuned</span>
                  </td>
                  <td className="text-center">{tunedModel.path}</td>
                  <td className="text-center">{(tunedModel.accuracy * 100).toFixed(1)}%</td>
                  <td className="text-center">{(tunedModel.precision * 100).toFixed(1)}%</td>
                  <td className="text-center">{(tunedModel.recall * 100).toFixed(1)}%</td>
                  <td className="text-center">{tunedModel.f1.toFixed(3)}</td>
                  <td className="text-center">{tunedModel.auc.toFixed(3)}</td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-2 gap-6">
        <Card className="border rounded-2xl">
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-800">Performance Metrics Comparison</h3>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={results.all_results.map(r => ({
                name: `${r.model} (${r.path})`,
                accuracy: (r.accuracy * 100).toFixed(1),
                f1: (r.f1 * 100).toFixed(1),
                auc: (r.auc * 100).toFixed(1)
              }))}>
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="accuracy" fill="#22c55e" name="Accuracy (%)" />
                <Bar dataKey="f1" fill="#3b82f6" name="F1 Score (%)" />
                <Bar dataKey="auc" fill="#8b5cf6" name="AUC (%)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border rounded-2xl">
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-800">Best Model Performance Profile</h3>
            {tunedModel && results.best_recall.model === "CatBoost" && results.best_recall.path.includes("A") && (
              <p className="text-xs text-green-600 mt-1">Comparing Best Recall Model vs Tuned Model</p>
            )}
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart 
                outerRadius={100}
                data={[
                  { 
                    metric: "Accuracy", 
                    bestRecall: results.all_results.find(r => r.recall === results.best_recall.score)?.accuracy || 0,
                    tuned: tunedModel?.accuracy || 0
                  },
                  { 
                    metric: "Precision", 
                    bestRecall: results.all_results.find(r => r.recall === results.best_recall.score)?.precision || 0,
                    tuned: tunedModel?.precision || 0
                  },
                  { 
                    metric: "Recall", 
                    bestRecall: results.best_recall.score,
                    tuned: tunedModel?.recall || 0
                  },
                  { 
                    metric: "F1 Score", 
                    bestRecall: results.all_results.find(r => r.recall === results.best_recall.score)?.f1 || 0,
                    tuned: tunedModel?.f1 || 0
                  },
                  { 
                    metric: "AUC", 
                    bestRecall: results.all_results.find(r => r.recall === results.best_recall.score)?.auc || 0,
                    tuned: tunedModel?.auc || 0
                  },
                ]}
              >
                <PolarGrid />
                <PolarAngleAxis dataKey="metric" />
                <PolarRadiusAxis angle={30} domain={[0, 1]} />
                
                {/* Best Recall Model - Always show */}
                <Radar 
                  name="Best Recall Model"
                  dataKey="bestRecall" 
                  stroke="#f97316" 
                  fill="#f97316" 
                  fillOpacity={0.3} 
                />
                
                {/* Tuned Model - Show only if recommended model is CatBoost Path A */}
                {tunedModel && results.best_recall.model === "CatBoost" && results.best_recall.path.includes("A") && (
                  <Radar 
                    name="Tuned Model"
                    dataKey="tuned" 
                    stroke="#10b981" 
                    fill="#10b981" 
                    fillOpacity={0.3} 
                  />
                )}
                
                <Tooltip />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Insights */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl border">
        <CardHeader>
          <h3 className="text-lg font-semibold text-gray-800">Key Insights & Recommendations</h3>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="p-3 bg-white rounded-xl border border-gray-100 shadow-sm">
            <p className="font-semibold text-blue-700">
              1. Best Overall Model
            </p>
            <p className="text-sm text-gray-700 mt-1">
              <b>{results.best_f1.model}</b> with <b>{results.best_f1.path}</b> strategy achieved the best F1 score of {results.best_f1.score.toFixed(3)}, 
              indicating optimal balance between precision and recall for attrition prediction.
            </p>
          </div>
          
          <div className="p-3 bg-white rounded-xl border border-gray-100 shadow-sm">
            <p className="font-semibold text-green-700">
              2. Highest Accuracy
            </p>
            <p className="text-sm text-gray-700 mt-1">
              <b>{results.best_accuracy.model}</b> ({results.best_accuracy.path}) achieved {(results.best_accuracy.score * 100).toFixed(1)}% accuracy, 
              making it excellent for overall prediction correctness.
            </p>
          </div>
          
          <div className="p-3 bg-white rounded-xl border border-gray-100 shadow-sm">
            <p className="font-semibold text-purple-700">
              3. Best Discrimination (AUC)
            </p>
            <p className="text-sm text-gray-700 mt-1">
              <b>{results.best_auc.model}</b> has the highest AUC of {results.best_auc.score.toFixed(3)}, 
              demonstrating superior ability to distinguish between employees who will leave vs stay.
            </p>
          </div>
          
          <div className="p-3 bg-white rounded-xl border border-gray-100 shadow-sm">
            <p className="font-semibold text-orange-700">
              4. Best at Catching Attrition (Recall)
            </p>
            <p className="text-sm text-gray-700 mt-1">
              <b>{results.best_recall.model}</b> ({results.best_recall.path}) achieved {(results.best_recall.score * 100).toFixed(1)}% recall, 
              best at identifying employees at risk of leaving - minimizing false negatives.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Back Button */}
      <div className="flex justify-start mt-4">
        <Button
          onClick={() => router.push('/ml/model-training')}
          className="bg-gray-100 text-gray-700 hover:bg-gray-200 px-4 py-2 rounded-xl"
        >
          ← Back to Model Training
        </Button>
      </div>

      {/* Tuning Modal */}
      <AnimatePresence>
        {tuning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4"
            >
              <div className="flex flex-col items-center space-y-4">
                <div className="relative">
                  <Loader2 className="w-16 h-16 text-orange-500 animate-spin" />
                  <div className="absolute inset-0 rounded-full border-4 border-orange-200"></div>
                </div>
                
                <h3 className="text-xl font-semibold text-gray-800">Tuning Model...</h3>
                
                <p className="text-center text-gray-600">
                  {tuningProgress || "Initializing..."}
                </p>
                
                <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-orange-500 to-red-500"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 10, ease: "linear" }}
                  />
                </div>
                
                <p className="text-xs text-gray-500 text-center">
                  This may take 10-30 seconds depending on dataset size
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
