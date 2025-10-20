"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

import { mockRecovery, mockForecast, mockWhatif } from "@/lib/mock";
import { useState } from "react";

export default function MachineLearningPage() {
  const [discount, setDiscount] = useState(0.9);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">🤖 Machine Learning</h1>

      <Tabs defaultValue="recovery" className="w-full">
        <TabsList>
          <TabsTrigger value="recovery">Recovery</TabsTrigger>
          <TabsTrigger value="forecast">Forecast</TabsTrigger>
          <TabsTrigger value="whatif">What-if</TabsTrigger>
        </TabsList>

        {/* Recovery */}
        <TabsContent value="recovery">
          <Card>
            <CardContent className="p-4">
              <h2 className="font-semibold text-lg mb-2">🔄 Recovery (raw vs recovered)</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={mockRecovery}>
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="raw" stroke="#ff8585ff" />
                  <Line type="monotone" dataKey="recovered" stroke="#16a34a" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Forecast */}
        <TabsContent value="forecast">
          <Card>
            <CardContent className="p-4">
              <h2 className="font-semibold text-lg mb-2">📈 Forecast (P10 / P50 / P90)</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={mockForecast}>
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line dataKey="p50" stroke="#2563eb" strokeWidth={2} />
                  <Line dataKey="p10" stroke="#16a34a" strokeDasharray="5 5" />
                  <Line dataKey="p90" stroke="#dc2626" strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* What-if */}
        <TabsContent value="whatif">
          <Card>
            <CardContent className="p-4 space-y-4">
              <h2 className="font-semibold text-lg">🧮 What-if Analysis</h2>
              <p className="text-gray-700">Adjust discount and see demand changes.</p>

              <Slider
                defaultValue={[discount * 100]}
                max={100}
                min={50}
                step={5}
                onValueChange={(val) => setDiscount(val[0] / 100)}
              />
              <p className="text-sm">Current discount: {(discount * 100).toFixed(0)}%</p>

              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={mockWhatif}>
                  <XAxis dataKey="discount" />
                  <YAxis />
                  <Tooltip />
                  <Line dataKey="demand" stroke="#9333ea" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
