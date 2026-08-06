export interface ChannelMonitoringItemDto {
  application: string | null;
  applicationData: string | null;
  channel: string;
  driver: string | null;
  endpoint: string | null;
  location: string;
  state: string;
}

export interface ChannelMonitoringSummaryDto {
  activeCalls: number;
  activeChannels: number;
  callsProcessed: number;
}

export interface ChannelMonitoringResponseDto {
  items: ChannelMonitoringItemDto[];
  lastUpdatedAt: string;
  sourceAvailable: boolean;
  summary: ChannelMonitoringSummaryDto;
}
