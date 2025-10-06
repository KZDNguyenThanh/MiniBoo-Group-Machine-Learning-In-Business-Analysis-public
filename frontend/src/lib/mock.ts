// Mock data cho demo charts

export const mockRecovery = [
  { hour: "10:00", raw: 50, recovered: 65 },
  { hour: "11:00", raw: 0,  recovered: 60 },
  { hour: "12:00", raw: 40, recovered: 55 },
  { hour: "13:00", raw: 70, recovered: 75 },
];

export const mockForecast = [
  { date: "2025-09-23", p10: 90, p50: 110, p90: 130 },
  { date: "2025-09-24", p10: 80, p50: 120, p90: 150 },
  { date: "2025-09-25", p10: 100, p50: 140, p90: 160 },
];

export const mockWhatif = [
  { discount: 0.9, demand: 100 },
  { discount: 0.8, demand: 120 },
  { discount: 0.7, demand: 150 },
];