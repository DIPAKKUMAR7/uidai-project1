export interface DistrictData {
  state: string;
  district: string;
  age_18_greater: number;
  demo_age_17_: number;
  bio_age_17_: number;
  activity_index: number;
  migration_signal_score: number;
  absolute_change: number;
  urban_pressure_score: number;
  concentration_ratio: number;
  net_flow: number;
  net_flow_percentage: number;
  trend: string | number;
  normalized_migration: number;
  normalized_pressure: number;
  normalized_activity: number;
  composite_intelligence_score: number;
  priority_level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface Alert {
  id: string;
  type: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  state: string;
  district?: string;
  message: string;
  timestamp: number;
  rule?: string;
}

export interface AlertRule {
  name: string;
  type: string;
  condition: string;
  threshold: number;
}

export interface AlertData {
  alert_rules: {
    IMMIGRATION_SIGNALS: { districts: DistrictData[] };
    EMIGRATION_SIGNALS: { districts: DistrictData[] };
    CRITICAL_URBAN_PRESSURE: { districts: DistrictData[] };
    HIGH_URBAN_PRESSURE: { districts: DistrictData[] };
    RAPID_INFLOW: { states: any[] };
  };
}

export type PageType = 'dashboard' | 'migration' | 'youth' | 'intelligence' | 'alerts';
