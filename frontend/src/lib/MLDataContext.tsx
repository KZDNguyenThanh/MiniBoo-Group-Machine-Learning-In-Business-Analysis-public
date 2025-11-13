"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

interface Statistics {
  total_rows: string;
  attrition_rate: string;
  missing_values: string;
  imbalance_ratio: string;
}

interface AttritionDataPoint {
  name: string;
  value: number;
  [key: string]: any; // Allow additional properties for chart compatibility
}

interface MLDataContextType {
  fileName: string;
  statistics: Statistics;
  attritionData: AttritionDataPoint[];
  dataset: any[];
  columns: string[];
  isDataLoaded: boolean;
  setMLData: (data: {
    fileName: string;
    statistics: Statistics;
    attritionData: AttritionDataPoint[];
    dataset: any[];
    columns: string[];
  }) => void;
  clearMLData: () => void;
}

const defaultStatistics: Statistics = {
  total_rows: "-",
  attrition_rate: "-",
  missing_values: "-",
  imbalance_ratio: "-"
};

const defaultAttritionData: AttritionDataPoint[] = [
  { name: "Left", value: 0 },
  { name: "Stayed", value: 0 },
];

const MLDataContext = createContext<MLDataContextType | undefined>(undefined);

export const MLDataProvider = ({ children }: { children: ReactNode }) => {
  const [fileName, setFileName] = useState<string>("No file chosen");
  const [statistics, setStatistics] = useState<Statistics>(defaultStatistics);
  const [attritionData, setAttritionData] = useState<AttritionDataPoint[]>(defaultAttritionData);
  const [dataset, setDataset] = useState<any[]>([]);
  const [columns, setColumns] = useState<string[]>([]);

  const isDataLoaded = dataset.length > 0;

  const setMLData = (data: {
    fileName: string;
    statistics: Statistics;
    attritionData: AttritionDataPoint[];
    dataset: any[];
    columns: string[];
  }) => {
    setFileName(data.fileName);
    setStatistics(data.statistics);
    setAttritionData(data.attritionData);
    setDataset(data.dataset);
    setColumns(data.columns);
  };

  const clearMLData = () => {
    setFileName("No file chosen");
    setStatistics(defaultStatistics);
    setAttritionData(defaultAttritionData);
    setDataset([]);
    setColumns([]);
  };

  return (
    <MLDataContext.Provider
      value={{
        fileName,
        statistics,
        attritionData,
        dataset,
        columns,
        isDataLoaded,
        setMLData,
        clearMLData,
      }}
    >
      {children}
    </MLDataContext.Provider>
  );
};

export const useMLData = () => {
  const context = useContext(MLDataContext);
  if (!context) {
    throw new Error("useMLData must be used within MLDataProvider");
  }
  return context;
};
