import {
  ActiveChannelSummaryDto,
  AsteriskAorContactDto,
  AsteriskChannelDto,
  AsteriskContactDto,
  AsteriskEndpointDto,
} from '../../../integrations/asterisk/dto/asterisk-health.dto';

export const MONITORING_REPOSITORY = Symbol('MONITORING_REPOSITORY');

export interface PjsipPhoneSnapshot {
  contacts: AsteriskContactDto[];
  endpoints: AsteriskEndpointDto[];
  sourceAvailable: boolean;
}

export interface ChannelMonitoringSnapshot {
  channels: AsteriskChannelDto[];
  sourceAvailable: boolean;
  summary: ActiveChannelSummaryDto;
}

export interface EndpointMonitoringSnapshot {
  aorContactsByEndpointId: Record<string, AsteriskAorContactDto[]>;
  endpoints: AsteriskEndpointDto[];
  sourceAvailable: boolean;
}

export interface MonitoringRepository {
  getChannelSnapshot(): Promise<ChannelMonitoringSnapshot>;
  getEndpointSnapshot(): Promise<EndpointMonitoringSnapshot>;
  getPjsipPhoneSnapshot(): Promise<PjsipPhoneSnapshot>;
}
