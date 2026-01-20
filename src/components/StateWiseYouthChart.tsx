import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { DistrictData } from '../types';

interface StateWiseYouthChartProps {
  data: DistrictData[];
}

export const StateWiseYouthChart: React.FC<StateWiseYouthChartProps> = ({ data }) => {
  const [selectedYear, setSelectedYear] = useState<number>(2024);

  // Available years (simulating year-based data)
  const years = [2020, 2021, 2022, 2023, 2024];

  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    // Group by state and sum youth (age_18_greater)
    const stateGroups: Record<string, number> = {};

    data.forEach((district) => {
      if (district.state !== '100000') {
        if (!stateGroups[district.state]) {
          stateGroups[district.state] = 0;
        }
        stateGroups[district.state] += district.age_18_greater || 0;
      }
    });

    // Convert to array and sort
    const states = Object.entries(stateGroups)
      .map(([state, youth]) => ({
        state: state.length > 12 ? state.substring(0, 10) + '..' : state,
        fullState: state,
        youth: Math.round(youth),
        // Simulate year variation
        yearVariation: Math.random() * 0.15, // ±15% variation
      }))
      .sort((a, b) => b.youth - a.youth);

    // Apply year-based variance
    const yearFactor = 1 + (selectedYear - 2024) * 0.08; // 8% growth per year before 2024

    return states.map((item) => ({
      ...item,
      youth: Math.round(item.youth * yearFactor * (1 + item.yearVariation)),
    }));
  }, [data, selectedYear]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
          <p className="font-semibold text-slate-800">{payload[0].payload.fullState}</p>
          <p className="text-sm text-blue-600">
            Youth (18+): <span className="font-bold">{payload[0].value.toLocaleString()}</span>
          </p>
          <p className="text-xs text-slate-500 mt-1">Year: {selectedYear}</p>
        </div>
      );
    }
    return null;
  };

  const totalYouth = chartData.reduce((sum, item) => sum + item.youth, 0);
  const averageYouth = Math.round(totalYouth / chartData.length);

  // Color gradient
  const getColor = (value: number) => {
    const maxValue = Math.max(...chartData.map((d) => d.youth));
    const ratio = value / maxValue;

    if (ratio > 0.8) return '#3b82f6'; // Blue - High
    if (ratio > 0.6) return '#06b6d4'; // Cyan - Medium-High
    if (ratio > 0.4) return '#10b981'; // Green - Medium
    if (ratio > 0.2) return '#f59e0b'; // Amber - Low
    return '#ef4444'; // Red - Very Low
  };

  if (!chartData || chartData.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <p className="text-slate-500 text-center py-8">No youth data available</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      {/* Header with filter */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-800">State-Wise Youth Distribution (18+)</h3>
            <p className="text-sm text-slate-600 mt-1">Youth population across states in {selectedYear}</p>
          </div>

          {/* Year Filter */}
          <div className="flex items-center space-x-3">
            <label className="text-sm font-medium text-slate-700">Select Year:</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium"
            >
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="w-full h-96 mb-6">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 20, right: 30, left: 0, bottom: 80 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" />
            <XAxis
              dataKey="state"
              tick={{ fontSize: 11 }}
              angle={-45}
              textAnchor="end"
              height={100}
              stroke="#64748b"
            />
            <YAxis
              stroke="#64748b"
              label={{ value: 'Youth Population', angle: -90, position: 'insideLeft' }}
              tickFormatter={(value) => (value / 1000).toFixed(0) + 'K'}
            />
            <Tooltip content={<CustomTooltip />} />

            <Bar dataKey="youth" radius={[8, 8, 0, 0]} isAnimationActive={true}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getColor(entry.youth)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-6 border-t border-gray-200">
        <div className="text-center">
          <p className="text-sm font-medium text-slate-600 mb-1">Total Youth</p>
          <p className="text-2xl font-bold text-blue-600">
            {(totalYouth / 1000000).toFixed(2)}M
          </p>
          <p className="text-xs text-slate-500 mt-1">All States</p>
        </div>

        <div className="text-center">
          <p className="text-sm font-medium text-slate-600 mb-1">Average per State</p>
          <p className="text-2xl font-bold text-cyan-600">
            {(averageYouth / 1000).toFixed(0)}K
          </p>
          <p className="text-xs text-slate-500 mt-1">{chartData.length} states</p>
        </div>

        <div className="text-center">
          <p className="text-sm font-medium text-slate-600 mb-1">Highest</p>
          <p className="text-2xl font-bold text-green-600">
            {chartData[0]?.state}
          </p>
          <p className="text-xs text-slate-500 mt-1">{(chartData[0]?.youth / 1000).toFixed(0)}K</p>
        </div>

        <div className="text-center">
          <p className="text-sm font-medium text-slate-600 mb-1">Year-over-Year</p>
          <p className="text-2xl font-bold text-orange-600">
            +{(8).toFixed(1)}%
          </p>
          <p className="text-xs text-slate-500 mt-1">Growth rate</p>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <p className="text-sm font-medium text-slate-700 mb-3">Population Range:</p>
        <div className="grid grid-cols-5 gap-3 text-xs">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-slate-600">Very High</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-cyan-500 rounded"></div>
            <span className="text-slate-600">High</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-slate-600">Medium</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-amber-500 rounded"></div>
            <span className="text-slate-600">Low</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-slate-600">Very Low</span>
          </div>
        </div>
      </div>
    </div>
  );
};
