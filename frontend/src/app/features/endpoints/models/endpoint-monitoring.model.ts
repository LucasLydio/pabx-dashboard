export type EndpointAvailability = 'available' | 'unavailable' | 'unknown';
export type EndpointClassification = 'extension' | 'trunk-or-service';
export type RttQuality = 'good' | 'warning' | 'critical' | 'unknown';

export interface EndpointMonitoringItem {
  availability: EndpointAvailability;
  channelCount: number;
  classification: EndpointClassification;
  contactUri: string | null;
  id: string;
  ipAddress: string | null;
  qualifyStatus: string | null;
  rttMs: number | null;
  rttQuality: RttQuality;
  status: string;
}

export interface EndpointMonitoringSummary {
  available: number;
  nonNumericEndpoints: number;
  numericExtensions: number;
  total: number;
  unavailable: number;
  unknown: number;
}

export interface EndpointMonitoringResponse {
  items: EndpointMonitoringItem[];
  lastUpdatedAt: string;
  sourceAvailable: boolean;
  summary: EndpointMonitoringSummary;
}

export interface EndpointAorContact {
  aorId: string;
  contactUri: string;
  ipAddress: string | null;
  qualifyStatus: string;
  rttMs: number | null;
  rttQuality: RttQuality;
}

export interface EndpointAorLookupResponse {
  aorId: string;
  contacts: EndpointAorContact[];
  lastUpdatedAt: string;
  sourceAvailable: boolean;
}
