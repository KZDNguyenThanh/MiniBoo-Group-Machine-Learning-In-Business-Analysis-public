"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

export default function ModelTrainingPage() {
  const [path, setPath] = useState<"A" | "B">("A");
  const [selectedModels, setSelectedModels] = useState<string[]>(["XGBoost", "CatBoost"]);

  const toggleModel = (model: string) => {
    setSelectedModels((prev) =>
      prev.includes(model) ? prev.filter((m) => m !== model) : [...prev, model]
    );
  };

  const models = [
    { name: "XGBoost", desc: "Gradient boosting with regularization" },
    { name: "Random Forest", desc: "Ensemble of decision trees" },
    { name: "Decision Tree", desc: "Simple interpretable model" },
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
          onClick={() => setPath("A")}
          className={`p-5 bg-white/70 border border-white/50 rounded-2xl backdrop-blur-2xl cursor-pointer transition-all shadow-md ${
            path === "A"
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
                  type="radio"
                  checked={path === "A"}
                  readOnly
                  className="accent-blue-500"
                />
                Auto (balanced)
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-400">
                <input type="radio" disabled /> Custom weights
              </label>
              <p className="text-xs text-gray-500 mt-1">
                Penalizes minority class errors more heavily during training.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Path B */}
        <Card
          onClick={() => setPath("B")}
          className={`p-5 bg-white/70 border border-white/50 rounded-2xl backdrop-blur-2xl cursor-pointer transition-all shadow-md ${
            path === "B"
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
          className="px-6 py-2 bg-gradient-to-r from-blue-500 via-cyan-400 to-teal-400 
          hover:from-blue-400 hover:via-cyan-300 hover:to-teal-300 
          text-white rounded-xl shadow-lg shadow-cyan-300/40 transition-all duration-300"
        >
          Train Models →
        </Button>
      </div>
    </motion.div>
  );
}
