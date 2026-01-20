import type { DistrictData } from '../types';
import districtDataJson from '../data/aadhaar_intelligence_final.json';

export const loadDistrictData = (): DistrictData[] => {
  return districtDataJson as DistrictData[];
};

export const getStates = (): string[] => {
  const data = loadDistrictData();
  const states = new Set(data.map((d) => d.state).filter((s) => s !== '100000'));
  return Array.from(states).sort();
};

export const getDistrictsByState = (state: string): string[] => {
  const data = loadDistrictData();
  const districts = data
    .filter((d) => d.state === state)
    .map((d) => d.district)
    .filter((d) => d !== '100000');
  return Array.from(new Set(districts)).sort();
};

export const getStateData = (state: string): DistrictData[] => {
  const data = loadDistrictData();
  return data.filter((d) => d.state === state);
};

export const getDistrictData = (state: string, district: string): DistrictData | undefined => {
  const data = loadDistrictData();
  return data.find((d) => d.state === state && d.district === district);
};

export const calculateNationalMetrics = () => {
  const data = loadDistrictData();

  const totalYouth = data.reduce((sum, d) => sum + d.age_18_greater, 0);
  const netMigration = data.reduce((sum, d) => sum + d.net_flow, 0);
  const immigrationHotspots = data.filter((d) => d.trend === 'Immigration' && d.migration_signal_score > 0.5).length;
  const criticalUrbanPressure = data.filter((d) => d.priority_level === 'CRITICAL').length;

  return {
    totalYouth,
    netMigration,
    immigrationHotspots,
    criticalUrbanPressure,
  };
};

export const loadAlertData = (): any => {
  return require('../data/alert_rules_and_logic.json');
};

export const generateAlerts = (districtData: DistrictData[]): any[] => {
  const alerts: any[] = [];
  let idCounter = 1;

  const criticalDistricts = districtData.filter((d) => d.priority_level === 'CRITICAL');
  criticalDistricts.forEach((district) => {
    if (district.urban_pressure_score > 80) {
      alerts.push({
        id: `alert-${idCounter++}`,
        type: 'CRITICAL_URBAN_PRESSURE',
        severity: 'CRITICAL',
        state: district.state,
        district: district.district,
        message: `Critical urban pressure detected in ${district.district} (Score: ${district.urban_pressure_score.toFixed(1)})`,
        timestamp: Date.now() - Math.random() * 86400000,
        rule: 'urban-pressure-critical',
      });
    }
  });

  const highMigrationDistricts = districtData.filter((d) => d.migration_signal_score > 0.7);
  highMigrationDistricts.forEach((district) => {
    alerts.push({
      id: `alert-${idCounter++}`,
      type: 'HIGH_MIGRATION_SIGNAL',
      severity: 'HIGH',
      state: district.state,
      district: district.district,
      message: `High migration signal detected (${(district.migration_signal_score * 100).toFixed(0)}%)`,
      timestamp: Date.now() - Math.random() * 86400000,
      rule: 'migration-signal-high',
    });
  });

  const youthConcentrationDistricts = districtData.filter((d) => d.age_18_greater > 500000);
  youthConcentrationDistricts.forEach((district) => {
    alerts.push({
      id: `alert-${idCounter++}`,
      type: 'YOUTH_CONCENTRATION',
      severity: 'MEDIUM',
      state: district.state,
      district: district.district,
      message: `High youth concentration (${district.age_18_greater.toLocaleString()} individuals age 18+)`,
      timestamp: Date.now() - Math.random() * 86400000,
      rule: 'youth-concentration-medium',
    });
  });

  return alerts.sort((a, b) => b.timestamp - a.timestamp);
};
