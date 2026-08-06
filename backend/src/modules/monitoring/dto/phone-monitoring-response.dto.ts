import { PhoneRegistrationState } from '../entities/phone-monitoring.entity';

export interface PhoneMonitoringItemDto {
  activeChannels: number;
  contactStatus: string | null;
  endpointId: string;
  endpointStatus: string;
  ipAddress: string | null;
  latencyMs: number | null;
  registrationState: PhoneRegistrationState;
  uri: string | null;
}

export interface PhoneMonitoringSummaryDto {
  offline: number;
  registered: number;
  total: number;
  unknown: number;
}

export interface PhoneMonitoringResponseDto {
  items: PhoneMonitoringItemDto[];
  lastUpdatedAt: string;
  sourceAvailable: boolean;
  summary: PhoneMonitoringSummaryDto;
}
