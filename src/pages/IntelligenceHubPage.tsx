import { useEffect, useState } from 'react';
import { Search, MapPin, TrendingUp, Activity, Users, AlertTriangle, Info } from 'lucide-react';
import { loadDistrictData, getStates, getDistrictsByState } from '../utils/dataLoader';
import type { DistrictData } from '../types';

export default function IntelligenceHubPage() {
  const [states] = useState<string[]>(getStates());
  const [selectedState, setSelectedState] = useState<string>('');
  const [districts, setDistricts] = useState<string[]>([]);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');
  const [districtData, setDistrictData] = useState<DistrictData | null>(null);
  const [priorityDistricts, setPriorityDistricts] = useState<DistrictData[]>([]);

  useEffect(() => {
    const data = loadDistrictData();
    const priority = data
      .filter((d) => d.priority_level !== 'LOW' && d.state !== '100000')
      .sort((a, b) => {
        const priorityOrder = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
        return (
          priorityOrder[b.priority_level as keyof typeof priorityOrder] -
          priorityOrder[a.priority_level as keyof typeof priorityOrder]
        );
      })
      .slice(0, 20);
    setPriorityDistricts(priority);
  }, []);

  useEffect(() => {
    if (selectedState) {
      const stateDistricts = getDistrictsByState(selectedState);
      setDistricts(stateDistricts);
      setSelectedDistrict('');
    }
  }, [selectedState]);

  useEffect(() => {
    if (selectedState && selectedDistrict) {
      const data = loadDistrictData();
      const district = data.find((d) => d.state === selectedState && d.district === selectedDistrict);
      setDistrictData(district || null);
    }
  }, [selectedState, selectedDistrict]);

  const getPriorityColor = (level: string) => {
    switch (level) {
      case 'CRITICAL':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'HIGH':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'MEDIUM':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default:
        return 'text-green-600 bg-green-50 border-green-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Intelligence Hub</h2>
        <p className="text-slate-600">Detailed district-level intelligence and search</p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">Search Districts</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
          {selectedState && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Select District</label>
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Districts</option>
                {districts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {districtData && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg shadow-md p-6 border border-blue-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800 mb-4">
                {districtData.district}, {districtData.state}
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-200">
                  <span className="text-slate-700 font-medium">Youth (18+)</span>
                  <span className="text-lg font-bold text-blue-600">{districtData.age_18_greater}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-200">
                  <span className="text-slate-700 font-medium">Net Migration Flow</span>
                  <span
                    className={`text-lg font-bold ${districtData.net_flow > 0 ? 'text-green-600' : 'text-red-600'}`}
                  >
                    {districtData.net_flow > 0 ? '+' : ''}{districtData.net_flow.toFixed(0)}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-slate-200">
                  <span className="text-slate-700 font-medium">Migration Signal</span>
                  <span className="text-lg font-bold text-purple-600">
                    {(districtData.migration_signal_score * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-bold text-slate-800 mb-3">Additional Metrics</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between p-2 bg-white rounded border border-slate-200">
                  <span className="text-slate-600">Activity Index</span>
                  <span className="font-semibold">{(districtData.activity_index * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between p-2 bg-white rounded border border-slate-200">
                  <span className="text-slate-600">Urban Pressure</span>
                  <span className="font-semibold">{districtData.urban_pressure_score.toFixed(2)}</span>
                </div>
                <div className="flex justify-between p-2 bg-white rounded border border-slate-200">
                  <span className="text-slate-600">Composite Score</span>
                  <span className="font-semibold">{districtData.composite_intelligence_score.toFixed(1)}</span>
                </div>
                <div className="flex justify-between p-2 bg-white rounded border border-slate-200">
                  <span className="text-slate-600">Priority Level</span>
                  <span className={`font-semibold px-2 py-1 rounded text-xs ${getPriorityColor(districtData.priority_level)}`}>
                    {districtData.priority_level}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold text-slate-800 mb-4">High Priority Districts</h3>
        <p className="text-sm text-slate-600 mb-4">Requires immediate attention</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {priorityDistricts.map((district, index) => (
            <div key={index} className={`border-l-4 pl-4 py-2 rounded ${getPriorityColor(district.priority_level)}`}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold text-slate-800">{district.district}</p>
                  <p className="text-xs text-slate-600">{district.state}</p>
                </div>
                <div className="text-right">
                  <span className={`text-xs font-bold px-2 py-1 rounded ${getPriorityColor(district.priority_level)}`}>
                    {district.priority_level}
                  </span>
                </div>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-600">Score: </span>
                  <span className="font-bold">{district.composite_intelligence_score.toFixed(1)}</span>
                </div>
                <div>
                  <span className="text-slate-600">Youth: </span>
                  <span className="font-bold">{district.age_18_greater}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
        <div className="flex items-start space-x-3">
          <Info className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
          <p className="text-sm text-slate-700">
            This intelligence hub provides detailed district-level analytics derived from Aadhaar activity patterns.
            Search by state and district to view specific metrics and intelligence scores.
          </p>
        </div>
      </div>
    </div>
  );
}
