export default function HomePage() {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-blue-600">Fresh50K Frontend 🚀</h1>
      <p className="mt-2 text-gray-700">
        Welcome! Use the navigation bar above to explore:
      </p>
      <ul className="list-disc pl-6 mt-3 space-y-1 text-gray-600">
        <li>📊 <b>Statistics</b> – Sales vs Stockouts charts</li>
        <li>🔄 <b>Recovery</b> – Raw vs recovered demand</li>
        <li>📈 <b>Forecast</b> – Demand prediction with quantiles</li>
        <li>🧮 <b>What-if</b> – Scenario testing with discount/weather</li>
      </ul>
    </div>
  );
}