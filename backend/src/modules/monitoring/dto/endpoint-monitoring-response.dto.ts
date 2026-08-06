import {
  EndpointAvailability,
  EndpointClassification,
  RttQuality,
} from '../entities/endpoint-monitoring.entity';

export interface EndpointMonitoringItemDto {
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

export interface EndpointMonitoringSummaryDto {
  available: number;
  nonNumericEndpoints: number;
  numericExtensions: number;
  total: number;
  unavailable: number;
  unknown: number;
}

export interface EndpointMonitoringResponseDto {
  items: EndpointMonitoringItemDto[];
  lastUpdatedAt: string;
  sourceAvailable: boolean;
  summary: EndpointMonitoringSummaryDto;
}
