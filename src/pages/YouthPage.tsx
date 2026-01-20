import { useEffect, useState } from 'react';
import { Users, TrendingDown, TrendingUp, Building2, Home } from 'lucide-react';
import { loadDistrictData } from '../utils/dataLoader';
import { StateWiseYouthChart } from '../components/StateWiseYouthChart';
import type { DistrictData } from '../types';

interface YouthMetrics {
  totalYouth: number;
  metroYouth: number;
  nonMetroYouth: number;
  growthRate: number;
  topGrowthDistricts: { state: string; district: string; youth: number }[];
  topDeclineDistricts: { state: string; district: string; youth: number }[];
}

export default function YouthPage() {
  const [metrics, setMetrics] = useState<YouthMetrics>({
    totalYouth: 0,
    metroYouth: 0,
    nonMetroYouth: 0,
    growthRate: 0,
    topGrowthDistricts: [],
    topDeclineDistricts: [],
  });
  const [allData] = useState<DistrictData[]>(loadDistrictData());

  useEffect(() => {
    const filteredData = allData.filter((d) => d.state !== '100000');

    const totalYouth = filteredData.reduce((sum, d) => sum + d.age_18_greater, 0);

    const metroDistricts = filteredData.filter((d) => d.urban_pressure_score > 2.0);
    const metroYouth = metroDistricts.reduce((sum, d) => sum + d.age_18_greater, 0);
    const nonMetroYouth = totalYouth - metroYouth;

    const growthDistricts = filteredData
      .filter((d) => d.net_flow > 0 && d.age_18_greater > 0)
      .sort((a, b) => b.age_18_greater - a.age_18_greater)
      .slice(0, 10)
      .map((d) => ({
        state: d.state,
        district: d.district,
        youth: d.age_18_greater,
      }));

    const declineDistricts = filteredData
      .filter((d) => d.net_flow < 0 && d.age_18_greater > 0)
      .sort((a, b) => a.net_flow - b.net_flow)
      .slice(0, 10)
      .map((d) => ({
        state: d.state,
        district: d.district,
        youth: d.age_18_greater,
      }));

    const avgMigration = filteredData.reduce((sum, d) => sum + d.net_flow, 0) / filteredData.length;
    const growthRate = (avgMigration / totalYouth) * 100;

    setMetrics({
      totalYouth,
      metroYouth,
      nonMetroYouth,
      growthRate,
      topGrowthDistricts: growthDistricts,
      topDeclineDistricts: declineDistricts,
    });
  }, [allData]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Youth Intelligence</h2>
        <p className="text-slate-600">Analysis of youth demographics and mobility patterns across India</p>
      </div>

      {/* State-Wise Youth Bar Chart */}
      {allData.length > 0 && (
        <StateWiseYouthChart data={allData} />
      )}

      <div className="bg-blue-50 border-l-4 border-blue-500 p-5 rounded-lg">
        <div className="flex items-start space-x-3">
          <Users className="w-6 h-6 text-blue-600 mt-1" />
          <div>
            <h3 className="font-semibold text-slate-800 mb-1">Youth Definition</h3>
            <p className="text-sm text-slate-700">
              For this analysis, <span className="font-bold">Youth</span> is defined as individuals aged{' '}
              <span className="font-bold">18 years and above</span> who have completed a biometric Aadhaar update. This
              metric serves as a proxy for economically active population and workforce participation.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <h3 className="text-sm font-medium text-slate-600 mb-1">Total Youth (18+)</h3>
          <p className="text-3xl font-bold text-slate-900 mb-2">{metrics.totalYouth.toLocaleString()}</p>
          <p className="text-xs text-slate-500">Biometric updates recorded</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-orange-100 p-3 rounded-lg">
              <Building2 className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <h3 className="text-sm font-medium text-slate-600 mb-1">Metro Youth</h3>
          <p className="text-3xl font-bold text-slate-900 mb-2">{metrics.metroYouth.toLocaleString()}</p>
          <p className="text-xs text-slate-500">
            {((metrics.metroYouth / metrics.totalYouth) * 100).toFixed(1)}% of total youth
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <Home className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <h3 className="text-sm font-medium text-slate-600 mb-1">Non-Metro Youth</h3>
          <p className="text-3xl font-bold text-slate-900 mb-2">{metrics.nonMetroYouth.toLocaleString()}</p>
          <p className="text-xs text-slate-500">
            {((metrics.nonMetroYouth / metrics.totalYouth) * 100).toFixed(1)}% of total youth
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800">Youth Growth Districts</h3>
            <TrendingUp className="w-5 h-5 text-green-600" />
          </div>
          <p className="text-sm text-slate-600 mb-4">Top districts with immigration and youth concentration</p>
          <div className="space-y-3">
            {metrics.topGrowthDistricts.map((district, index) => (
              <div key={index} className="bg-gradient-to-r from-green-50 to-white p-3 rounded-lg border border-green-200">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-slate-800">{district.district}</p>
                    <p className="text-xs text-slate-600">{district.state}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-green-600">{district.youth.toLocaleString()}</p>
                    <p className="text-xs text-slate-600">Youth (18+)</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-200">
            <p className="text-sm text-slate-700">
              <span className="font-semibold">Growth Pattern:</span> These districts attract young talent due to
              economic opportunities, educational institutions, and urban infrastructure.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800">Youth Drainage Districts</h3>
            <TrendingDown className="w-5 h-5 text-red-600" />
          </div>
          <p className="text-sm text-slate-600 mb-4">Districts experiencing youth emigration</p>
          <div className="space-y-3">
            {metrics.topDeclineDistricts.map((district, index) => (
              <div key={index} className="bg-gradient-to-r from-red-50 to-white p-3 rounded-lg border border-red-200">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-slate-800">{district.district}</p>
                    <p className="text-xs text-slate-600">{district.state}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-red-600">{district.youth.toLocaleString()}</p>
                    <p className="text-xs text-slate-600">Youth (18+)</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-200">
            <p className="text-sm text-slate-700">
              <span className="font-semibold">Decline Pattern:</span> Youth drainage from smaller regions to large
              cities creates long-term workforce imbalances and economic stagnation.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Metro vs Non-Metro Comparison</h3>
        <div className="grid grid-cols-2 gap-6">
          <div className="text-center">
            <div className="relative pt-1">
              <div className="flex mb-2 items-center justify-between">
                <span className="text-sm font-semibold text-blue-600">Metro Areas</span>
                <span className="text-sm font-semibold text-blue-600">
                  {((metrics.metroYouth / metrics.totalYouth) * 100).toFixed(1)}%
                </span>
              </div>
              <div className="overflow-hidden h-4 text-xs flex rounded-full bg-blue-200">
                <div
                  style={{ width: `${(metrics.metroYouth / metrics.totalYouth) * 100}%` }}
                  className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-600"
                />
              </div>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">{metrics.metroYouth.toLocaleString()}</p>
          </div>
          <div className="text-center">
            <div className="relative pt-1">
              <div className="flex mb-2 items-center justify-between">
                <span className="text-sm font-semibold text-green-600">Non-Metro Areas</span>
                <span className="text-sm font-semibold text-green-600">
                  {((metrics.nonMetroYouth / metrics.totalYouth) * 100).toFixed(1)}%
                </span>
              </div>
              <div className="overflow-hidden h-4 text-xs flex rounded-full bg-green-200">
                <div
                  style={{ width: `${(metrics.nonMetroYouth / metrics.totalYouth) * 100}%` }}
                  className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-green-600"
                />
              </div>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">{metrics.nonMetroYouth.toLocaleString()}</p>
          </div>
        </div>
        <div className="mt-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
          <p className="text-sm text-slate-700">
            <span className="font-semibold">Policy Insight:</span> The concentration of youth in metro areas (districts
            with urban pressure score &gt; 2.0) indicates systematic migration toward urban centers. This creates a
            dual challenge: overcrowding in cities and talent shortage in rural regions. Targeted policies for rural
            employment generation and infrastructure development are critical to balance this distribution.
          </p>
        </div>
      </div>

      <div className="bg-slate-100 rounded-lg p-4 border border-slate-300">
        <p className="text-xs text-slate-600 text-center">
          Youth metrics based on Aadhaar biometric updates (age 18+). Insights represent aggregated trends for policy
          planning, not exact population counts.
        </p>
      </div>
    </div>
  );
}
