"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { useMLData } from "@/lib/MLDataContext";

export default function ModelTrainingPage() {
  const router = useRouter();
  const { isDataLoaded } = useMLData();
  
  const [selectedPaths, setSelectedPaths] = useState<("A" | "B")[]>(["A"]);
  const [selectedModels, setSelectedModels] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [trainingProgress, setTrainingProgress] = useState<string>("");

  const togglePath = (pathOption: "A" | "B") => {
    setSelectedPaths((prev) =>
      prev.includes(pathOption) 
        ? prev.filter((p) => p !== pathOption) 
        : [...prev, pathOption]
    );
  };

  const toggleModel = (model: string) => {
    setSelectedModels((prev) =>
      prev.includes(model) ? prev.filter((m) => m !== model) : [...prev, model]
    );
  };

  const handleTrainModels = async () => {
    // chk selections
    if (selectedModels.length === 0) {
      setError("Please select at least one model to train");
      return;
    }

    if (!isDataLoaded) {
      setError("Please upload a dataset first in Data Preprocessing page");
      return;
    }

    // clear old tuned model
    localStorage.removeItem("tuned_model");

    setLoading(true);
    setError(null);
    setTrainingProgress("Initializing training...");

    try {
      setTrainingProgress("Training baseline models...");
      
      const response = await fetch("http://localhost:8000/api/ml/train-models", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          selected_models: selectedModels,
          selected_paths: selectedPaths,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Training failed");
      }

      const data = await response.json();
      
      setTrainingProgress("Training completed! Redirecting to results...");
      
      // save to session
      sessionStorage.setItem("training_results", JSON.stringify(data));
      
      // redirect after delay
      setTimeout(() => {
        router.push("/ml/report");
      }, 1500);

    } catch (err: any) {
      console.error("Training error:", err);
      setError(err.message || "An error occurred during training");
      setLoading(false);
      setTrainingProgress("");
    }
  };

  const models = [
    { name: "XGBoost", desc: "Gradient boosting with regularization" },
    { name: "RandomForest", desc: "Ensemble of decision trees" },
    { name: "DecisionTree", desc: "Simple interpretable model" },
    { name: "CatBoost", desc: "Handles categorical features well" },
  ];

  return (
    <motion.div
      className="flex flex-col h-full gap-5 text-gray-700 
      bg-gradient-to-br from-white via-white/80 to-blue-50
      p-6 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.05)]"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* === HEADER === */}
      <div className="flex-none text-center mt-2">
        <h1 className="text-2xl font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent">
          Model Training
        </h1>
        <p className="text-gray-500 text-sm">
          Choose your training strategy and models to proceed.
        </p>
      </div>

      {/* === TRAINING PATHS === */}
      <div className="grid grid-cols-2 gap-4 flex-none">
        {/* Path A */}
        <Card
          onClick={() => togglePath("A")}
          className={`p-5 bg-white/70 border border-white/50 rounded-2xl backdrop-blur-2xl cursor-pointer transition-all shadow-md ${
            selectedPaths.includes("A")
              ? "ring-2 ring-blue-400 shadow-blue-200 scale-[1.02]"
              : "hover:shadow-lg hover:bg-white/80"
          }`}
        >
          <CardHeader className="p-0 mb-2">
            <h3 className="text-lg font-semibold text-cyan-600">
              Path A: Weighted Training
            </h3>
            <p className="text-sm text-gray-500">
              Adjust class weights instead of resampling data.
            </p>
          </CardHeader>
          <CardContent className="p-0">
            <div className="flex flex-col gap-2 mt-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selectedPaths.includes("A")}
                  readOnly
                  className="accent-blue-500"
                />
                Auto (balanced)
              </label>
              <p className="text-xs text-gray-500 mt-1">
                Penalizes minority class errors more heavily during training.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Path B */}
        <Card
          onClick={() => togglePath("B")}
          className={`p-5 bg-white/70 border border-white/50 rounded-2xl backdrop-blur-2xl cursor-pointer transition-all shadow-md ${
            selectedPaths.includes("B")
              ? "ring-2 ring-green-400 shadow-green-200 scale-[1.02]"
              : "hover:shadow-lg hover:bg-white/80"
          }`}
        >
          <CardHeader className="p-0 mb-2">
            <h3 className="text-lg font-semibold text-emerald-600">
              Path B: Resampling
            </h3>
            <p className="text-sm text-gray-500">
              Oversample minority class to balance dataset.
            </p>
          </CardHeader>
          <CardContent className="p-0">
            <div className="bg-white/60 p-3 rounded-md text-sm text-gray-700 shadow-inner">
              <span className="font-semibold text-emerald-600">SMOTE-NC</span> – Synthetic
              Minority Oversampling for mixed data types.
            </div>
          </CardContent>
        </Card>
      </div>

      {/* === MODEL SELECTION === */}
      <div className="flex-1 flex flex-col min-h-0">
        <h3 className="text-lg font-semibold mb-3 flex-none text-cyan-600">
          Select Models to Train
        </h3>
        <div className="grid grid-cols-4 gap-4 flex-1 min-h-0">
          {models.map((m) => {
            const isSelected = selectedModels.includes(m.name);
            return (
              <Card
                key={m.name}
                onClick={() => toggleModel(m.name)}
                className={`p-4 cursor-pointer bg-white/70 border border-white/50 backdrop-blur-2xl transition-all flex flex-col justify-between rounded-2xl ${
                  isSelected
                    ? "ring-2 ring-cyan-400 shadow-cyan-200 scale-[1.02]"
                    : "hover:bg-white/80 hover:shadow-md"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-800">{m.name}</h4>
                  {isSelected && <CheckCircle2 className="text-cyan-500" size={18} />}
                </div>
                <p className="text-sm text-gray-500">{m.desc}</p>
              </Card>
            );
          })}
        </div>
      </div>

      {/* === TRAIN BUTTON === */}
      <div className="flex justify-end flex-none">
        <Button
          onClick={handleTrainModels}
          disabled={loading || selectedModels.length === 0}
          className="px-6 py-2 bg-gradient-to-r from-blue-500 via-cyan-400 to-teal-400 
          hover:from-blue-400 hover:via-cyan-300 hover:to-teal-300 
          text-white rounded-xl shadow-lg shadow-cyan-300/40 transition-all duration-300
          disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {loading ? "Training..." : "Train Models →"}
        </Button>
      </div>

      {/* === LOADING OVERLAY === */}
      <AnimatePresence>
        {loading && (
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
              className="bg-white rounded-2xl p-8 shadow-2xl max-w-md w-full mx-4"
            >
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-12 h-12 text-cyan-500 animate-spin" />
                <h3 className="text-xl font-semibold text-gray-800">Training Models</h3>
                <p className="text-sm text-gray-600 text-center">{trainingProgress}</p>
                <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                  <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full animate-pulse" style={{ width: "70%" }}></div>
                </div>
                <p className="text-xs text-gray-500 text-center">
                  This may take a few minutes depending on dataset size and selected models...
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* === ERROR MESSAGE === */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-6 bg-red-50 border border-red-200 rounded-xl p-4 shadow-lg z-50 max-w-md"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="text-sm font-semibold text-red-800 mb-1">Training Error</h4>
                <p className="text-sm text-red-600">{error}</p>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-red-400 hover:text-red-600 transition-colors"
              >
                ×
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
