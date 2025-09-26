"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";

export default function MachineLearningPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">🤖 Machine Learning</h1>

      <Tabs defaultValue="recovery" className="w-full">
        {/* Tab selector */}
        <TabsList>
          <TabsTrigger value="recovery">Recovery</TabsTrigger>
          <TabsTrigger value="forecast">Forecast</TabsTrigger>
          <TabsTrigger value="whatif">What-if</TabsTrigger>
        </TabsList>

        {/* Tab: Recovery */}
        <TabsContent value="recovery">
          <Card>
            <CardContent className="p-4">
              <h2 className="font-semibold text-lg mb-2">🔄 Recovery</h2>
              <p className="text-gray-700">Here will be raw vs recovered demand comparison (mock).</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Forecast */}
        <TabsContent value="forecast">
          <Card>
            <CardContent className="p-4">
              <h2 className="font-semibold text-lg mb-2">📈 Forecast</h2>
              <p className="text-gray-700">Here will be demand forecast with quantiles (P10, P50, P90).</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: What-if */}
        <TabsContent value="whatif">
          <Card>
            <CardContent className="p-4">
              <h2 className="font-semibold text-lg mb-2">🧮 What-if Analysis</h2>
              <p className="text-gray-700">Here will be interactive sliders for scenario testing.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
