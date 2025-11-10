"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from "recharts";

export default function ReportPage() {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await fetch("/api/report");
        const data = await res.json();
        setTimeout(() => setReport(data), 800); // fake delay for UX
      } catch (err) {
        console.error("Error fetching report:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-600">
        <div className="w-10 h-10 border-4 border-blue-300 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p>Generating performance report...</p>
      </div>
    );
  }

  if (!report) return <p className="text-center text-gray-500 mt-8">No report data available.</p>;

  return (
    <main className="flex flex-col space-y-6 w-full max-w-7xl mx-auto p-6">
      <h2 className="text-2xl font-semibold text-gray-800">Model Performance Report</h2>
      <p className="text-gray-600">Comprehensive analysis of all trained models and their performance metrics.</p>

      {/* Top Metric Summary */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-green-50 border-green-200 rounded-2xl">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-green-700">{(report.metrics.accuracy * 100).toFixed(0)}%</p>
            <p className="text-sm text-gray-600 mt-1">Best Accuracy</p>
            <p className="text-xs mt-2 text-green-800 font-medium">{report.best_model}</p>
          </CardContent>
        </Card>

        <Card className="bg-blue-50 border-blue-200 rounded-2xl">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-blue-700">{report.metrics.f1.toFixed(2)}</p>
            <p className="text-sm text-gray-600 mt-1">Best F1 Score</p>
            <p className="text-xs mt-2 text-blue-800 font-medium">{report.best_model}</p>
          </CardContent>
        </Card>

        <Card className="bg-purple-50 border-purple-200 rounded-2xl">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-purple-700">{report.metrics.auc.toFixed(2)}</p>
            <p className="text-sm text-gray-600 mt-1">Best AUC</p>
            <p className="text-xs mt-2 text-purple-800 font-medium">{report.best_model}</p>
          </CardContent>
        </Card>

        <Card className="bg-orange-50 border-orange-200 rounded-2xl">
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-orange-700">{report.metrics.runtime.toFixed(1)}s</p>
            <p className="text-sm text-gray-600 mt-1">Fastest Runtime</p>
            <p className="text-xs mt-2 text-orange-800 font-medium">Decision Tree</p>
          </CardContent>
        </Card>
      </div>

      {/* Recommended Model */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="border-green-300 bg-green-50/30">
          <CardHeader>
            <h3 className="text-lg font-semibold text-green-800 flex items-center gap-2">
              <span>🏆 Recommended Model</span>
              <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-md">Best Performance</span>
            </h3>
          </CardHeader>
          <CardContent className="text-sm text-gray-700">
            <p>
              <b>{report.best_model}</b> achieves the best balance of accuracy, F1 score, and AUC-ROC, making it ideal for HR attrition prediction scenarios.
            </p>
            <p className="mt-2 text-gray-600">
              Accuracy: <b>{(report.metrics.accuracy * 100).toFixed(0)}%</b> • F1: <b>{report.metrics.f1}</b> • AUC: <b>{report.metrics.auc}</b> • Runtime:{" "}
              <b>{report.metrics.runtime}s</b>
            </p>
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
                <th>Runtime</th>
              </tr>
            </thead>
            <tbody>
              {report.models.map((m: any, i: number) => (
                <tr key={i} className={`border-b ${m.best ? "bg-green-50 font-medium" : "hover:bg-gray-50"}`}>
                  <td className="py-2 px-3">
                    {m.name}{" "}
                    {m.best && <span className="ml-1 text-xs bg-green-200 text-green-700 px-1.5 py-0.5 rounded">Best</span>}
                  </td>
                  <td className="text-center">{m.path}</td>
                  <td className="text-center">{m.accuracy}</td>
                  <td className="text-center">{m.precision}</td>
                  <td className="text-center">{m.recall}</td>
                  <td className="text-center">{m.f1}</td>
                  <td className="text-center">{m.auc}</td>
                  <td className="text-center">{m.runtime}s</td>
                </tr>
              ))}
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
              <BarChart data={report.models}>
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="accuracy" fill="#22c55e" />
                <Bar dataKey="f1" fill="#3b82f6" />
                <Bar dataKey="auc" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border rounded-2xl">
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-800">Best Model Performance Profile</h3>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart
                outerRadius={100}
                data={[
                  { metric: "Accuracy", value: report.metrics.accuracy },
                  { metric: "Precision", value: 0.76 },
                  { metric: "Recall", value: 0.82 },
                  { metric: "F1 Score", value: report.metrics.f1 },
                  { metric: "AUC", value: report.metrics.auc },
                ]}
              >
                <PolarGrid />
                <PolarAngleAxis dataKey="metric" />
                <PolarRadiusAxis angle={30} domain={[0, 1]} />
                <Radar dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.4} />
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
          {report.insights.map((item: any, idx: number) => (
            <div key={idx} className="p-3 bg-white rounded-xl border border-gray-100 shadow-sm">
              <p className="font-semibold text-blue-700">
                {idx + 1}. {item.title}
              </p>
              <p className="text-sm text-gray-700 mt-1">{item.detail}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Back Button */}
      <div className="flex justify-start mt-4">
        <Button
          onClick={() => window.history.back()}
          className="bg-gray-100 text-gray-700 hover:bg-gray-200 px-4 py-2 rounded-xl"
        >
          ← Back to Prediction
        </Button>
      </div>
    </main>
  );
}
