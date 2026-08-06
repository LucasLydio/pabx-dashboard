export type AsteriskStatus = 'online' | 'offline';
export type MetricStatus = 'ok' | 'warning' | 'critical' | 'unknown';

export interface DashboardMetric {
  label: string;
  status: MetricStatus;
  unit: '%' | 'count' | 'text';
  value: number | string | null;
}

export interface DashboardAlert {
  message: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface DashboardEvent {
  description: string;
  occurredAt: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface DashboardResponse {
  activeCalls: DashboardMetric;
  alerts: DashboardAlert[];
  asteriskStatus: AsteriskStatus;
  availableTrunks: DashboardMetric;
  cpuUsage: DashboardMetric;
  diskUsage: DashboardMetric;
  lastUpdatedAt: string;
  offlinePhones: DashboardMetric;
  ramUsage: DashboardMetric;
  recentEvents: DashboardEvent[];
  registeredPhones: DashboardMetric;
  systemHealth: DashboardMetric[];
  uptime: DashboardMetric;
}
