export type PhoneRegistrationState = 'registered' | 'offline' | 'unknown';

export interface PhoneMonitoringItem {
  activeChannels: number;
  contactStatus: string | null;
  endpointId: string;
  endpointStatus: string;
  ipAddress: string | null;
  latencyMs: number | null;
  registrationState: PhoneRegistrationState;
  uri: string | null;
}

export interface PhoneMonitoringSummary {
  offline: number;
  registered: number;
  total: number;
  unknown: number;
}

export interface PhoneMonitoringResponse {
  items: PhoneMonitoringItem[];
  lastUpdatedAt: string;
  sourceAvailable: boolean;
  summary: PhoneMonitoringSummary;
}
