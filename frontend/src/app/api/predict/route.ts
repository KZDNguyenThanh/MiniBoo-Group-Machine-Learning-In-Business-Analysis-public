// app/api/predict/route.ts
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json();

  // Fake response (backend sẽ thay phần này sau)
  const fakeResult = {
    riskScore: 0.72,
    riskLevel: "High",
    model: "CatBoost",
    metrics: { f1: 0.79, auc: 0.91 },
    shapValues: [
      { feature: "Overtime (Yes)", value: 0.12 },
      { feature: "Job Satisfaction (Low)", value: 0.12 },
      { feature: "Monthly Income ($2500)", value: -0.08 },
      { feature: "Years at Company (2)", value: 0.09 },
    ],
    insights: [
      {
        title: "Address Overtime Issues",
        detail: "Consider workload redistribution or hiring support to reduce overtime.",
      },
      {
        title: "Improve Job Satisfaction",
        detail: "Implement 1-on-1 meetings and engagement programs.",
      },
      {
        title: "Review Compensation Package",
        detail: "Consider salary adjustment or bonus increase.",
      },
    ],
  };

  return NextResponse.json(fakeResult);
}
