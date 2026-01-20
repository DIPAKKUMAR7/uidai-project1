import { useEffect, useState } from 'react';
import { Users, TrendingUp, MapPin, AlertCircle, TrendingDown, BarChart3 } from 'lucide-react';
import { loadDistrictData, calculateNationalMetrics } from '../utils/dataLoader';
import type { DistrictData, PageType } from '../types';

interface DashboardPageProps {
  onNavigate?: (page: PageType) => void;
}

export default function DashboardPage({ onNavigate }: DashboardPageProps) {
  const [metrics, setMetrics] = useState({
    totalYouth: 0,
    netMigration: 0,
    immigrationHotspots: 0,
    criticalUrbanPressure: 0,
  });
  const [stateData, setStateData] = useState<{ state: string; inequality: number; netMigration: number }[]>([]);

  useEffect(() => {
    const nationalMetrics = calculateNationalMetrics();
    setMetrics(nationalMetrics);

    const data = loadDistrictData();
    const stateMap = new Map<string, { inequality: number; netMigration: number; count: number }>();

    data.forEach((d) => {
      if (d.state === '100000') return;
      if (!stateMap.has(d.state)) {
        stateMap.set(d.state, { inequality: 0, netMigration: 0, count: 0 });
      }
      const state = stateMap.get(d.state)!;
      state.inequality += d.activity_index / Math.max(d.urban_pressure_score, 0.1);
      state.netMigration += d.net_flow;
      state.count += 1;
    });

    const states = Array.from(stateMap.entries())
      .map(([state, values]) => ({
        state,
        inequality: values.inequality / values.count,
        netMigration: values.netMigration,
      }))
      .sort((a, b) => b.inequality - a.inequality)
      .slice(0, 10);

    setStateData(states);
  }, []);

  const kpiCards = [
    {
      title: 'Total Youth (18+)',
      value: metrics.totalYouth.toLocaleString(),
      icon: Users,
      color: 'blue',
      description: 'Biometric updates recorded',
    },
    {
      title: 'Net Migration',
      value: metrics.netMigration > 0 ? `+${metrics.netMigration.toLocaleString()}` : metrics.netMigration.toLocaleString(),
      icon: TrendingUp,
      color: metrics.netMigration > 0 ? 'green' : 'red',
      description: 'National-level flow',
    },
    {
      title: 'Immigration Hotspots',
      value: metrics.immigrationHotspots,
      icon: MapPin,
      color: 'orange',
      description: 'High inflow districts',
    },
    {
      title: 'Critical Urban Pressure',
      value: metrics.criticalUrbanPressure,
      icon: AlertCircle,
      color: 'red',
      description: 'Districts under stress',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">National Dashboard</h2>
        <p className="text-slate-600">High-level overview of migration patterns and youth demographics across India</p>
      </div>

      {/* Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <button
          onClick={() => onNavigate?.('migration')}
          className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg shadow-md p-8 hover:shadow-lg transition-all hover:scale-105 cursor-pointer border-2 border-green-200 group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-4 bg-green-200 rounded-lg group-hover:bg-green-300 transition-colors">
              <TrendingUp className="w-8 h-8 text-green-700" />
            </div>
            <TrendingDown className="w-6 h-6 text-red-500 opacity-50" />
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mb-2">Migration Analysis</h3>
          <p className="text-slate-600 mb-4">Explore immigration and emigration trends across states with interactive line charts showing inflow and outflow patterns.</p>
          <div className="flex items-center text-green-700 font-semibold group-hover:translate-x-2 transition-transform">
            View Details <span className="ml-2">→</span>
          </div>
        </button>

        <button
          onClick={() => onNavigate?.('youth')}
          className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg shadow-md p-8 hover:shadow-lg transition-all hover:scale-105 cursor-pointer border-2 border-blue-200 group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-4 bg-blue-200 rounded-lg group-hover:bg-blue-300 transition-colors">
              <BarChart3 className="w-8 h-8 text-blue-700" />
            </div>
            <Users className="w-6 h-6 text-blue-500 opacity-50" />
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mb-2">Youth Intelligence</h3>
          <p className="text-slate-600 mb-4">Analyze state-wise youth population (18+) with year-wise filters, showing demographic distribution and growth trends.</p>
          <div className="flex items-center text-blue-700 font-semibold group-hover:translate-x-2 transition-transform">
            View Details <span className="ml-2">→</span>
          </div>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((card, index) => {
          const Icon = card.icon;
          const colorClasses = {
            blue: 'bg-blue-100 text-blue-600',
            green: 'bg-green-100 text-green-600',
            red: 'bg-red-100 text-red-600',
            orange: 'bg-orange-100 text-orange-600',
          };
          return (
            <div key={index} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${colorClasses[card.color as keyof typeof colorClasses]}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
              <h3 className="text-sm font-medium text-slate-600 mb-1">{card.title}</h3>
              <p className="text-3xl font-bold text-slate-900 mb-1">{card.value}</p>
              <p className="text-xs text-slate-500">{card.description}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Top 10 States by Population Inequality</h3>
          <p className="text-sm text-slate-600 mb-4">Activity Index vs Urban Pressure Score</p>
          <div className="space-y-3">
            {stateData.map((state, index) => (
              <div key={index} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-700 font-medium">{state.state}</span>
                  <span className="text-slate-900 font-semibold">{state.inequality.toFixed(2)}</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full"
                    style={{ width: `${Math.min((state.inequality / 15) * 100, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-sm text-slate-700">
              <span className="font-semibold">Policy Insight:</span> States with high inequality ratios indicate uneven
              distribution of economic activity relative to urbanization pressure. This suggests concentrated growth in
              specific urban centers while rural areas face stagnation.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Net Migration by State</h3>
          <p className="text-sm text-slate-600 mb-4">Current flow patterns (positive = immigration)</p>
          <div className="space-y-3">
            {stateData
              .sort((a, b) => Math.abs(b.netMigration) - Math.abs(a.netMigration))
              .slice(0, 10)
              .map((state, index) => (
                <div key={index} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-700 font-medium">{state.state}</span>
                    <span className={`font-semibold ${state.netMigration > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {state.netMigration > 0 ? '+' : ''}
                      {state.netMigration.toFixed(0)}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <div className="flex-1 bg-slate-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          state.netMigration > 0
                            ? 'bg-gradient-to-r from-green-500 to-green-600'
                            : 'bg-gradient-to-r from-red-500 to-red-600'
                        }`}
                        style={{
                          width: `${Math.min((Math.abs(state.netMigration) / 1000) * 100, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
          </div>
          <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
            <p className="text-sm text-slate-700">
              <span className="font-semibold">Policy Insight:</span> Migration trends reveal systematic movement toward
              economically prosperous states. Negative flows indicate potential skill drain and economic challenges in
              origin regions requiring targeted intervention.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-slate-100 rounded-lg p-4 border border-slate-300">
        <p className="text-xs text-slate-600 text-center">
          Insights represent aggregated trend signals based on UIDAI activity data, not exact population counts. Data
          processed for policy analysis and planning purposes.
        </p>
      </div>
    </div>
  );
}
