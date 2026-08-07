import { RttQuality } from '../entities/endpoint-monitoring.entity';

export interface EndpointAorContactDto {
  aorId: string;
  contactUri: string;
  ipAddress: string | null;
  qualifyStatus: string;
  rttMs: number | null;
  rttQuality: RttQuality;
}

export interface EndpointAorLookupResponseDto {
  aorId: string;
  contacts: EndpointAorContactDto[];
  lastUpdatedAt: string;
  sourceAvailable: boolean;
}
