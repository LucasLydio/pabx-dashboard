export type AsteriskAvailability = 'online' | 'offline';
export type MetricStatus = 'ok' | 'warning' | 'critical' | 'unknown';

export interface MetricDto {
  label: string;
  status: MetricStatus;
  unit: '%' | 'count' | 'text';
  value: number | string | null;
}

export interface AsteriskEndpointDto {
  id: string;
  channelCount: number;
  isNumericExtension: boolean;
  status: string;
}

export interface AsteriskContactDto {
  endpointId: string;
  ip: string | null;
  latencyMs: number | null;
  status: string;
  uri: string;
}

export interface AsteriskAorContactDto {
  aorId: string;
  contactUri: string;
  ipAddress: string | null;
  qualifyStatus: string;
  rttMs: number | null;
}

export interface ActiveChannelSummaryDto {
  activeCalls: number;
  activeChannels: number;
  callsProcessed: number;
}

export interface AsteriskChannelDto {
  application: string | null;
  applicationData: string | null;
  channel: string;
  driver: string | null;
  endpoint: string | null;
  location: string;
  state: string;
}

export interface UptimeSummaryDto {
  lastReload: string | null;
  systemUptime: string | null;
}

export interface SystemResourceSummaryDto {
  cpuUsagePercent: number | null;
  diskUsagePercent: number | null;
  loadAverage1m: number | null;
  memoryUsagePercent: number | null;
}
