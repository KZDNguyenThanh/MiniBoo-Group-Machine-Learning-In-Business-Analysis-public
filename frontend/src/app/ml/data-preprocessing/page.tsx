"use client";

import { useState, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Upload, X, ArrowUpDown } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { useMLData } from "@/lib/MLDataContext";

interface Statistics {
  total_rows: string;
  attrition_rate: string;
  missing_values: string;
  imbalance_ratio: string;
}

interface DatasetResponse {
  success: boolean;
  filename: string;
  statistics: Statistics;
  attrition_distribution: {
    Left: number;
    Stayed: number;
  };
  data: any[];
  columns: string[];
  total_columns: number;
}

export default function DataPreprocessingPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [sortConfig, setSortConfig] = useState<{ column: string; direction: 'asc' | 'desc' } | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const rowsPerPage = 100;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // use ml data context
  const { fileName, statistics, attritionData, dataset, columns, setMLData, clearMLData } = useMLData();

  const COLORS = ["#ef4444", "#22c55e"];

  // sort handler
  const handleSort = (column: string) => {
    setSortConfig((prev) => {
      if (prev?.column === column) {
        // toggle or remove
        if (prev.direction === 'asc') return { column, direction: 'desc' };
        return null;
      }
      return { column, direction: 'asc' };
    });
    setCurrentPage(1); // reset to page 1 when sorting
  };

  // apply sorting
  const processedDataset = useMemo(() => {
    let result = [...dataset];

    // sort if needed
    if (sortConfig) {
      result.sort((a, b) => {
        const aVal = a[sortConfig.column];
        const bVal = b[sortConfig.column];

        // null check
        if (aVal === null || aVal === undefined) return 1;
        if (bVal === null || bVal === undefined) return -1;

        // num sort
        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
        }

        // str sort
        const aStr = String(aVal).toLowerCase();
        const bStr = String(bVal).toLowerCase();
        if (aStr < bStr) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aStr > bStr) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [dataset, sortConfig]);

  // pagination
  const totalPages = Math.ceil(processedDataset.length / rowsPerPage);
  const paginatedDataset = useMemo(() => {
    const startIdx = (currentPage - 1) * rowsPerPage;
    const endIdx = startIdx + rowsPerPage;
    return processedDataset.slice(startIdx, endIdx);
  }, [processedDataset, currentPage]);

  // calc attrition stats
  const processedAttritionData = useMemo(() => {
    if (processedDataset.length === 0) {
      return [
        { name: "Left", value: 0 },
        { name: "Stayed", value: 0 },
      ];
    }

    const left = processedDataset.filter((row) => row.Attrition === "Yes").length;
    const stayed = processedDataset.filter((row) => row.Attrition === "No").length;

    return [
      { name: "Left", value: left },
      { name: "Stayed", value: stayed },
    ];
  }, [processedDataset]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    
    // upload to backend
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("http://localhost:8000/api/ml/upload-dataset", {
        method: "POST",
        body: formData,
      });

      const data: DatasetResponse = await response.json();
      
      if (data.success) {
        // save to ctx
        setMLData({
          fileName: selectedFile.name,
          statistics: data.statistics,
          attritionData: [
            { name: "Left", value: data.attrition_distribution.Left },
            { name: "Stayed", value: data.attrition_distribution.Stayed },
          ],
          dataset: data.data,
          columns: data.columns,
        });
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      alert("Error uploading file. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleUnloadData = () => {
    // clear ctx
    setFile(null);
    setSortConfig(null);
    setCurrentPage(1);
    clearMLData();
    
    // reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const metrics = [
    { label: "Total Rows", value: statistics.total_rows },
    { label: "Attrition Rate", value: statistics.attrition_rate },
    { label: "Missing Values", value: statistics.missing_values },
    { label: "Imbalance Ratio", value: statistics.imbalance_ratio },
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
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            className="flex items-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-500 
            hover:from-cyan-300 hover:to-blue-400 text-white shadow-md transition-all duration-300
            disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Upload size={14} /> {loading ? "Loading..." : "Choose File"}
          </Button>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">{fileName}</span>
            {dataset.length > 0 && (
              <button
                onClick={handleUnloadData}
                className="p-1 rounded-full hover:bg-red-100 transition-colors duration-200 group"
                title="Remove data"
              >
                <X size={16} className="text-gray-400 group-hover:text-red-500" />
              </button>
            )}
          </div>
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
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-base text-cyan-600">
                Dataset Viewer {processedDataset.length > 0 && `(${processedDataset.length} rows)`}
              </h3>
              {sortConfig && (
                <button
                  onClick={() => setSortConfig(null)}
                  className="text-xs text-gray-500 hover:text-cyan-600 underline"
                >
                  Clear sort
                </button>
              )}
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-hidden">
            <div className="overflow-auto max-h-[500px]">
              {processedDataset.length > 0 ? (
                <table className="w-full text-xs text-gray-700 border-collapse">
                  <thead className="bg-gray-100/60 text-cyan-600 uppercase text-[11px] tracking-wide sticky top-0 z-10">
                    <tr>
                      {columns.map((col) => (
                        <th key={col} className="p-2 text-left whitespace-nowrap border-b-2 border-cyan-200">
                          <div className="flex items-center gap-1.5">
                            <span>{col}</span>
                            {/* Sort button */}
                            <button
                              onClick={() => handleSort(col)}
                              className={`p-0.5 rounded hover:bg-cyan-100 transition-colors ${
                                sortConfig?.column === col ? 'bg-cyan-100' : ''
                              }`}
                              title="Sort"
                            >
                              <ArrowUpDown 
                                className={`w-3 h-3 ${
                                  sortConfig?.column === col 
                                    ? sortConfig.direction === 'asc' 
                                      ? 'text-cyan-700 rotate-180' 
                                      : 'text-cyan-700'
                                    : 'text-gray-400'
                                }`}
                              />
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedDataset.map((row, i) => (
                      <tr
                        key={i}
                        className="border-b border-gray-100 hover:bg-cyan-50 transition-all duration-200"
                      >
                        {columns.map((col) => {
                          const value = row[col];
                          const isAttrition = col === 'Attrition';
                          return (
                            <td 
                              key={col} 
                              className={`p-2 whitespace-nowrap ${
                                isAttrition 
                                  ? value === 'Yes' 
                                    ? 'text-red-500 font-semibold' 
                                    : 'text-green-600 font-semibold'
                                  : ''
                              }`}
                            >
                              {value !== null && value !== undefined ? String(value) : '-'}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : dataset.length > 0 ? (
                <div className="h-full flex items-center justify-center text-gray-400">
                  No data to display
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-400">
                  No data loaded
                </div>
              )}
            </div>
            
            {/* Pagination */}
            {processedDataset.length > rowsPerPage && (
              <div className="flex items-center justify-center gap-2 mt-4 pb-2">
                {/* First page */}
                <button
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 text-xs rounded-lg border transition-all duration-200
                    disabled:opacity-40 disabled:cursor-not-allowed
                    enabled:hover:bg-cyan-50 enabled:border-cyan-300
                    border-gray-200 text-gray-600"
                >
                  First
                </button>
                
                {/* Previous */}
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 text-xs rounded-lg border transition-all duration-200
                    disabled:opacity-40 disabled:cursor-not-allowed
                    enabled:hover:bg-cyan-50 enabled:border-cyan-300
                    border-gray-200 text-gray-600"
                >
                  ←
                </button>
                
                {/* Page numbers */}
                {(() => {
                  const pages = [];
                  const maxVisible = 5;
                  let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
                  let endPage = Math.min(totalPages, startPage + maxVisible - 1);
                  
                  if (endPage - startPage + 1 < maxVisible) {
                    startPage = Math.max(1, endPage - maxVisible + 1);
                  }
                  
                  if (startPage > 1) {
                    pages.push(
                      <button
                        key={1}
                        onClick={() => setCurrentPage(1)}
                        className="px-3 py-1.5 text-xs rounded-lg border transition-all duration-200
                          hover:bg-cyan-50 border-gray-200 text-gray-600"
                      >
                        1
                      </button>
                    );
                    if (startPage > 2) {
                      pages.push(<span key="dots1" className="text-gray-400">...</span>);
                    }
                  }
                  
                  for (let i = startPage; i <= endPage; i++) {
                    pages.push(
                      <button
                        key={i}
                        onClick={() => setCurrentPage(i)}
                        className={`px-3 py-1.5 text-xs rounded-lg border transition-all duration-200
                          ${currentPage === i 
                            ? 'bg-cyan-500 text-white border-cyan-500 font-semibold' 
                            : 'hover:bg-cyan-50 border-gray-200 text-gray-600'
                          }`}
                      >
                        {i}
                      </button>
                    );
                  }
                  
                  if (endPage < totalPages) {
                    if (endPage < totalPages - 1) {
                      pages.push(<span key="dots2" className="text-gray-400">...</span>);
                    }
                    pages.push(
                      <button
                        key={totalPages}
                        onClick={() => setCurrentPage(totalPages)}
                        className="px-3 py-1.5 text-xs rounded-lg border transition-all duration-200
                          hover:bg-cyan-50 border-gray-200 text-gray-600"
                      >
                        {totalPages}
                      </button>
                    );
                  }
                  
                  return pages;
                })()}
                
                {/* Next */}
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 text-xs rounded-lg border transition-all duration-200
                    disabled:opacity-40 disabled:cursor-not-allowed
                    enabled:hover:bg-cyan-50 enabled:border-cyan-300
                    border-gray-200 text-gray-600"
                >
                  →
                </button>
                
                {/* Last page */}
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 text-xs rounded-lg border transition-all duration-200
                    disabled:opacity-40 disabled:cursor-not-allowed
                    enabled:hover:bg-cyan-50 enabled:border-cyan-300
                    border-gray-200 text-gray-600"
                >
                  Last
                </button>
                
                <span className="text-xs text-gray-500 ml-2">
                  Page {currentPage} of {totalPages}
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Attrition Distribution */}
        <Card className="flex flex-col bg-white/70 border border-white/50 rounded-2xl backdrop-blur-2xl">
          <CardHeader className="pb-2">
            <h3 className="font-semibold text-base text-cyan-600">Attrition Distribution</h3>
            {sortConfig && processedDataset.length > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                Sorted by: {sortConfig.column} ({sortConfig.direction === 'asc' ? 'Ascending' : 'Descending'})
              </p>
            )}
          </CardHeader>
          <CardContent className="flex-1 flex justify-center items-center">
            {processedDataset.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart style={{ filter: "drop-shadow(0px 0px 6px rgba(0,0,0,0.1))" }}>
                  <Pie
                    data={processedAttritionData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={6}
                  >
                    {processedAttritionData.map((_, i) => (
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
            ) : dataset.length > 0 ? (
              <div className="text-gray-400 text-sm">No data to display</div>
            ) : (
              <div className="text-gray-400 text-sm">No data loaded</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Floating Train Button - Only show when data is loaded */}
      <AnimatePresence>
        {processedDataset.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-8 right-8 z-50"
          >
            <Button
              onClick={() => router.push('/ml/model-training')}
              className="px-6 py-3 rounded-xl font-medium text-white 
              bg-gradient-to-r from-blue-500 via-cyan-400 to-teal-400 
              hover:from-blue-400 hover:via-cyan-300 hover:to-teal-300 
              shadow-xl shadow-cyan-400/50 hover:shadow-2xl hover:shadow-cyan-400/60
              transition-all duration-300 hover:scale-105"
            >
              Proceed to Train Models →
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
