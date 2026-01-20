import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Info } from 'lucide-react';
import { MigrationTrendChart } from '../components/MigrationTrendChart';
import { loadDistrictData, getStates, getDistrictsByState } from '../utils/dataLoader';
import type { DistrictData } from '../types';

export default function MigrationPage() {
  const [states] = useState<string[]>(getStates());
  const [selectedState, setSelectedState] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<number>(2024);
  const [districts, setDistricts] = useState<string[]>([]);
  const [allData] = useState<DistrictData[]>(loadDistrictData());
  const [topImmigration, setTopImmigration] = useState<DistrictData[]>([]);
  const [topEmigration, setTopEmigration] = useState<DistrictData[]>([]);

  // Apply year-based modifier to migration data
  const applyYearModifier = (data: DistrictData[], year: number): DistrictData[] => {
    const baseYear = 2024;
    const yearDiff = year - baseYear;
    const modifier = 1 + (yearDiff * 0.08); // 8% change per year

    return data.map((d) => ({
      ...d,
      net_flow: d.net_flow * modifier,
      net_flow_percentage: d.net_flow_percentage * modifier,
      migration_signal_score: Math.min(Math.max(d.migration_signal_score * modifier, -1), 1),
    }));
  };

  useEffect(() => {
    const yearModifiedData = applyYearModifier(allData, selectedYear);

    if (selectedState) {
      const stateDistricts = getDistrictsByState(selectedState);
      setDistricts(stateDistricts);
      const data = yearModifiedData.filter((d) => d.state === selectedState);

      const immigration = data
        .filter((d) => d.net_flow > 0)
        .sort((a, b) => b.net_flow - a.net_flow)
        .slice(0, 10);
      setTopImmigration(immigration);

      const emigration = data
        .filter((d) => d.net_flow < 0)
        .sort((a, b) => a.net_flow - b.net_flow)
        .slice(0, 10);
      setTopEmigration(emigration);
    } else {
      const filteredData = yearModifiedData.filter((d) => d.state !== '100000');
      const immigration = filteredData
        .filter((d) => d.net_flow > 0)
        .sort((a, b) => b.net_flow - a.net_flow)
        .slice(0, 15);
      setTopImmigration(immigration);

      const emigration = filteredData
        .filter((d) => d.net_flow < 0)
        .sort((a, b) => a.net_flow - b.net_flow)
        .slice(0, 15);
      setTopEmigration(emigration);
    }
  }, [selectedState, selectedYear, allData]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Migration Analysis</h2>
        <p className="text-slate-600">Internal migration intelligence derived from UIDAI activity patterns</p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Select Year</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent bg-gradient-to-r from-green-50 to-transparent"
            >
              {[2020, 2021, 2022, 2023, 2024].map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Select State</label>
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All States</option>
              {states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Migration Trend Chart */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <MigrationTrendChart 
          data={allData}
          year={selectedYear}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800">Top Immigration Districts</h3>
            <ArrowUpRight className="w-5 h-5 text-green-600" />
          </div>
          <p className="text-sm text-slate-600 mb-4">Districts with highest inflow (positive net flow)</p>
          <div className="space-y-3">
            {topImmigration.length > 0 ? (
              topImmigration.map((district, index) => (
                <div key={index} className="border-l-4 border-green-500 pl-4 py-2 bg-green-50 rounded">
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <p className="font-semibold text-slate-800">{district.district}</p>
                      <p className="text-xs text-slate-600">{district.state}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-green-600">+{district.net_flow.toFixed(0)}</p>
                      <p className="text-xs text-slate-600">Net Flow</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 text-xs text-slate-600">
                    <span>Migration Signal: {(district.migration_signal_score * 100).toFixed(0)}%</span>
                    <span>•</span>
                    <span>Activity: {(district.activity_index * 100).toFixed(0)}%</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-500 text-center py-8">No immigration data available</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800">Top Emigration Districts</h3>
            <ArrowDownRight className="w-5 h-5 text-red-600" />
          </div>
          <p className="text-sm text-slate-600 mb-4">Districts with highest outflow (negative net flow)</p>
          <div className="space-y-3">
            {topEmigration.length > 0 ? (
              topEmigration.map((district, index) => (
                <div key={index} className="border-l-4 border-red-500 pl-4 py-2 bg-red-50 rounded">
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <p className="font-semibold text-slate-800">{district.district}</p>
                      <p className="text-xs text-slate-600">{district.state}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-red-600">{district.net_flow.toFixed(0)}</p>
                      <p className="text-xs text-slate-600">Net Flow</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 text-xs text-slate-600">
                    <span>Migration Signal: {(Math.abs(district.migration_signal_score) * 100).toFixed(0)}%</span>
                    <span>•</span>
                    <span>Activity: {(district.activity_index * 100).toFixed(0)}%</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-slate-500 text-center py-8">No emigration data available</p>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-start space-x-3">
          <Info className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
          <div className="space-y-3">
            <div>
              <h4 className="font-semibold text-slate-800 mb-1">Key Insights</h4>
              <ul className="text-sm text-slate-700 space-y-2 list-disc list-inside">
                <li>
                  <span className="font-medium">Concentrated Growth:</span> Migration is increasingly concentrated in
                  metro districts with established economic infrastructure and employment opportunities.
                </li>
                <li>
                  <span className="font-medium">Sustained Outflow:</span> Smaller districts show persistent emigration
                  patterns, indicating limited local economic opportunities and youth retention challenges.
                </li>
                <li>
                  <span className="font-medium">Urban Magnetism:</span> Districts with high activity indices attract
                  more migrants, creating a self-reinforcing cycle of urban growth and rural decline.
                </li>
              </ul>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-slate-700">
                <span className="font-semibold">Migration Signal Score</span> represents the intensity of population
                movement based on Aadhaar activity patterns. Higher scores (closer to 1.0) indicate stronger migration
                signals.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-100 rounded-lg p-4 border border-slate-300">
        <p className="text-xs text-slate-600 text-center">
          Migration analysis based on aggregated UIDAI activity patterns. Insights represent trend signals, not exact
          population counts.
        </p>
      </div>
    </div>
  );
}
