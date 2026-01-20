import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import type { DistrictData } from '../types';

interface MigrationTrendChartProps {
  data: DistrictData[];
  selectedState?: string;
  year?: number;
}

export const MigrationTrendChart: React.FC<MigrationTrendChartProps> = ({ data, selectedState, year = 2024 }) => {
  const chartData = useMemo(() => {
    if (!data || data.length === 0) return [];

    // Apply year modifier for historical trend simulation
    const baseYear = 2024;
    const yearDiff = year - baseYear;
    const modifier = 1 + (yearDiff * 0.08); // 8% change per year

    // Group data by state or create aggregated trends
    const stateGroups: Record<string, DistrictData[]> = {};

    data.forEach((district) => {
      if (!stateGroups[district.state]) {
        stateGroups[district.state] = [];
      }
      stateGroups[district.state].push(district);
    });

    // Create trend data for top states/districts
    const trends = Object.entries(stateGroups)
      .sort((a, b) => {
        const aTotal = a[1].reduce((sum, d) => sum + Math.abs(d.net_flow), 0);
        const bTotal = b[1].reduce((sum, d) => sum + Math.abs(d.net_flow), 0);
        return bTotal - aTotal;
      })
      .slice(0, 12)
      .map(([state, districts], index) => {
        const totalImmigration = districts
          .filter((d) => d.net_flow > 0)
          .reduce((sum, d) => sum + d.net_flow * modifier, 0);

        const totalEmigration = Math.abs(
          districts
            .filter((d) => d.net_flow < 0)
            .reduce((sum, d) => sum + d.net_flow * modifier, 0)
        );

        return {
          name: state.length > 15 ? state.substring(0, 12) + '...' : state,
          fullName: state,
          immigration: Math.round(totalImmigration),
          emigration: Math.round(totalEmigration),
          netFlow: Math.round(totalImmigration - totalEmigration),
          migrationScore: (
            districts.reduce((sum, d) => sum + d.migration_signal_score, 0) / districts.length
          ).toFixed(2),
          year: year,
        };
      });

    return trends;
  }, [data, year]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
          <p className="font-semibold text-slate-800">{payload[0].payload.fullName}</p>
          <p className="text-sm text-green-600">
            Immigration: <span className="font-bold">{payload[0].payload.immigration}</span>
          </p>
          <p className="text-sm text-red-600">
            Emigration: <span className="font-bold">{payload[0].payload.emigration}</span>
          </p>
          <p className="text-sm text-slate-600">
            Net Flow: <span className="font-semibold">{payload[0].payload.netFlow}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  if (!chartData || chartData.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <p className="text-slate-500 text-center py-8">No migration data available for chart</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="mb-4">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Migration Trends Over States - {year}</h3>
            <p className="text-sm text-slate-600">
              Immigration (Green) vs Emigration (Red) trends across regions
            </p>
          </div>
          <div className="text-xs bg-green-50 px-3 py-1 rounded-full border border-green-200 text-green-800 font-medium">
            Year {year}
          </div>
        </div>
      </div>

      <div className="w-full h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={80}
              stroke="#64748b"
            />
            <YAxis
              tick={{ fontSize: 12 }}
              stroke="#64748b"
              label={{ value: 'Net Flow Population', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="top"
              height={36}
              wrapperStyle={{ paddingBottom: '20px' }}
            />

            {/* Immigration Line - Green */}
            <Line
              type="monotone"
              dataKey="immigration"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ fill: '#10b981', r: 5 }}
              activeDot={{ r: 7 }}
              name="Immigration (Inflow)"
              isAnimationActive={true}
            />

            {/* Emigration Line - Red */}
            <Line
              type="monotone"
              dataKey="emigration"
              stroke="#ef4444"
              strokeWidth={3}
              dot={{ fill: '#ef4444', r: 5 }}
              activeDot={{ r: 7 }}
              name="Emigration (Outflow)"
              isAnimationActive={true}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200">
        <div className="text-center">
          <div className="flex items-center justify-center mb-2">
            <div className="w-3 h-3 bg-green-600 rounded-full mr-2"></div>
            <span className="text-sm font-medium text-slate-600">Total Immigration</span>
          </div>
          <p className="text-2xl font-bold text-green-600">
            {chartData.reduce((sum, d) => sum + d.immigration, 0).toLocaleString()}
          </p>
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center mb-2">
            <div className="w-3 h-3 bg-red-600 rounded-full mr-2"></div>
            <span className="text-sm font-medium text-slate-600">Total Emigration</span>
          </div>
          <p className="text-2xl font-bold text-red-600">
            {chartData.reduce((sum, d) => sum + d.emigration, 0).toLocaleString()}
          </p>
        </div>

        <div className="text-center">
          <div className="flex items-center justify-center mb-2">
            <div className="w-3 h-3 bg-blue-600 rounded-full mr-2"></div>
            <span className="text-sm font-medium text-slate-600">Net Balance</span>
          </div>
          <p className="text-2xl font-bold text-blue-600">
            {(
              chartData.reduce((sum, d) => sum + d.immigration, 0) -
              chartData.reduce((sum, d) => sum + d.emigration, 0)
            ).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
};
