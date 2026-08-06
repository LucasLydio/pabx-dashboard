export type EndpointClassification = 'extension' | 'trunk-or-service';
export type EndpointAvailability = 'available' | 'unavailable' | 'unknown';
export type RttQuality = 'good' | 'warning' | 'critical' | 'unknown';

export interface EndpointMonitoringEntity {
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
