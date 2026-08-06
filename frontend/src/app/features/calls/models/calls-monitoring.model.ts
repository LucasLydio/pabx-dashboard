export interface CallMonitoringItem {
  application: string | null;
  applicationData: string | null;
  channel: string;
  driver: string | null;
  endpoint: string | null;
  location: string;
  state: string;
}

export interface CallMonitoringSummary {
  activeCalls: number;
  activeChannels: number;
  callsProcessed: number;
}

export interface CallMonitoringResponse {
  items: CallMonitoringItem[];
  lastUpdatedAt: string;
  sourceAvailable: boolean;
  summary: CallMonitoringSummary;
}
