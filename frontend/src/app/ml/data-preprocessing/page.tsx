"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

export default function DataPreprocessingPage() {
  const [file, setFile] = useState<File | null>(null);

  const attritionData = [
    { name: "Left", value: 16.1 },
    { name: "Stayed", value: 83.9 },
  ];
  const COLORS = ["#ef4444", "#22c55e"];

  const metrics = [
    { label: "Total Rows", value: "1,470" },
    { label: "Attrition Rate", value: "16.1%" },
    { label: "Missing Values", value: "0%" },
    { label: "Imbalance Ratio", value: "5.2 : 1" },
  ];

  const dataset = [
    { age: 41, dept: "Sales", sat: 2, inc: "$5k", yrs: 8, over: "No", attr: "No" },
    { age: 48, dept: "R&D", sat: 3, inc: "$9k", yrs: 10, over: "Yes", attr: "No" },
    { age: 37, dept: "R&D", sat: 4, inc: "$2k", yrs: 7, over: "No", attr: "Yes" },
    { age: 27, dept: "HR", sat: 1, inc: "$4k", yrs: 6, over: "Yes", attr: "No" },
  ];

  return (
    <motion.div
      className="flex flex-col h-full gap-5 text-gray-700 
      bg-gradient-to-br from-white via-white/80 to-blue-50
      p-6 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.05)]"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Upload Section */}
      <Card className="p-5 bg-white/70 border border-white/40 rounded-2xl 
      backdrop-blur-2xl shadow-[0_4px_20px_rgba(0,0,0,0.05)]
      hover:shadow-[0_8px_25px_rgba(0,0,0,0.1)] transition-all duration-300">
        <h2 className="text-lg font-semibold tracking-wide bg-gradient-to-r from-cyan-500 to-blue-500 bg-clip-text text-transparent">
          Upload CSV Dataset
        </h2>
        <p className="text-xs text-gray-500 mb-4">
          Upload your HR dataset to begin the attrition analysis.
        </p>
        <div className="flex items-center gap-3">
          <Input
            type="file"
            accept=".csv"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="max-w-xs bg-white/40 border border-gray-300 text-gray-700 file:text-gray-700 file:bg-transparent"
          />
          <Button
            className="flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-500 
            hover:from-cyan-300 hover:to-blue-400 text-white shadow-md transition-all duration-300"
          >
            <Upload size={14} /> Choose File
          </Button>
          {file && <span className="text-xs text-gray-600 italic">{file.name}</span>}
        </div>
      </Card>

      {/* Metrics */}
      <div className="grid grid-cols-4 gap-4">
        {metrics.map((m) => (
          <Card
            key={m.label}
            className="p-4 text-center rounded-2xl bg-white/70 border border-white/50 
            backdrop-blur-2xl shadow-inner hover:shadow-md transition-all duration-300"
          >
            <h4 className="text-xs text-gray-500 uppercase tracking-wider">{m.label}</h4>
            <p className="text-lg font-semibold text-cyan-600">{m.value}</p>
          </Card>
        ))}
      </div>

      {/* Dataset & Chart */}
      <div className="grid grid-cols-3 gap-4 flex-1 min-h-0">
        {/* Dataset Viewer */}
        <Card className="col-span-2 flex flex-col bg-white/70 border border-white/50 rounded-2xl 
        backdrop-blur-2xl shadow-inner">
          <CardHeader className="pb-2">
            <h3 className="font-semibold text-base text-cyan-600">Dataset Viewer</h3>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden">
            <div className="h-full overflow-hidden">
              <table className="w-full text-xs text-gray-700 table-fixed">
                <thead className="bg-gray-100/60 text-cyan-600 uppercase text-[11px] tracking-wide">
                  <tr>
                    {["Age", "Department", "Satisfaction", "Income", "Years", "Overtime", "Attrition"].map((h) => (
                      <th key={h} className="p-2 text-left">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {dataset.map((row, i) => (
                    <tr
                      key={i}
                      className="border-b border-gray-100 hover:bg-cyan-50 transition-all duration-200"
                    >
                      <td className="p-2">{row.age}</td>
                      <td>{row.dept}</td>
                      <td>{row.sat}</td>
                      <td>{row.inc}</td>
                      <td>{row.yrs}</td>
                      <td>{row.over}</td>
                      <td className={row.attr === "Yes" ? "text-red-500" : "text-green-600"}>{row.attr}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Attrition Distribution */}
        <Card className="flex flex-col bg-white/70 border border-white/50 rounded-2xl backdrop-blur-2xl">
          <CardHeader className="pb-2">
            <h3 className="font-semibold text-base text-cyan-600">Attrition Distribution</h3>
          </CardHeader>
          <CardContent className="flex-1 flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart style={{ filter: "drop-shadow(0px 0px 6px rgba(0,0,0,0.1))" }}>
                <Pie
                  data={attritionData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={6}
                >
                  {attritionData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(255,255,255,0.8)",
                    color: "#111",
                    border: "1px solid rgba(0,0,0,0.1)",
                    borderRadius: "8px",
                    fontSize: "12px",
                    backdropFilter: "blur(10px)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Train Button */}
      <div className="flex justify-end">
        <Button
          className="px-5 py-2 rounded-xl font-medium text-white 
          bg-gradient-to-r from-blue-500 via-cyan-400 to-teal-400 
          hover:from-blue-400 hover:via-cyan-300 hover:to-teal-300 
          shadow-lg shadow-cyan-400/40 transition-all duration-300"
        >
          Proceed to Train Models →
        </Button>
      </div>
    </motion.div>
  );
}
