import { Injectable } from '@nestjs/common';
import { AsteriskChannelDto } from '../../../integrations/asterisk/dto/asterisk-health.dto';
import {
  ChannelMonitoringItemDto,
  ChannelMonitoringSummaryDto,
} from '../dto/channel-monitoring-response.dto';
import { ChannelMonitoringEntity } from '../entities/channel-monitoring.entity';

@Injectable()
export class ChannelMonitoringMapper {
  toEntities(channels: AsteriskChannelDto[]): ChannelMonitoringEntity[] {
    return channels.map((channel) => ({
      channel: channel.channel,
      location: channel.location,
      state: channel.state,
      application: channel.application,
      applicationData: channel.applicationData,
      driver: channel.driver,
      endpoint: channel.endpoint,
    }));
  }

  toItemDto(entity: ChannelMonitoringEntity): ChannelMonitoringItemDto {
    return {
      channel: entity.channel,
      location: entity.location,
      state: entity.state,
      application: entity.application,
      applicationData: entity.applicationData,
      driver: entity.driver,
      endpoint: entity.endpoint,
    };
  }

  toSummary(summary: ChannelMonitoringSummaryDto): ChannelMonitoringSummaryDto {
    return {
      activeCalls: summary.activeCalls,
      activeChannels: summary.activeChannels,
      callsProcessed: summary.callsProcessed,
    };
  }
}
