import { Inject, Injectable } from '@nestjs/common';
import { ChannelMonitoringResponseDto } from './dto/channel-monitoring-response.dto';
import { ConnectionStatusResponseDto } from './dto/connection-status-response.dto';
import { EndpointMonitoringResponseDto } from './dto/endpoint-monitoring-response.dto';
import { PhoneMonitoringResponseDto } from './dto/phone-monitoring-response.dto';
import { AsteriskSshProfile } from '../../integrations/asterisk/dto/asterisk-connection-status.dto';
import { AsteriskService } from '../../integrations/asterisk/asterisk.service';
import {
  MONITORING_REPOSITORY,
  MonitoringRepository,
} from './interfaces/monitoring.repository.interface';
import { PhoneMonitoringMapper } from './mappers/phone-monitoring.mapper';
import { ChannelMonitoringMapper } from './mappers/channel-monitoring.mapper';
import { EndpointMonitoringMapper } from './mappers/endpoint-monitoring.mapper';

@Injectable()
export class MonitoringService {
  constructor(
    @Inject(MONITORING_REPOSITORY)
    private readonly monitoringRepository: MonitoringRepository,
    private readonly phoneMonitoringMapper: PhoneMonitoringMapper,
    private readonly channelMonitoringMapper: ChannelMonitoringMapper,
    private readonly endpointMonitoringMapper: EndpointMonitoringMapper,
    private readonly asteriskService: AsteriskService,
  ) {}

  async getChannels(): Promise<ChannelMonitoringResponseDto> {
    const snapshot = await this.monitoringRepository.getChannelSnapshot();
    const entities = this.channelMonitoringMapper.toEntities(snapshot.channels);

    return {
      items: entities.map((entity) => this.channelMonitoringMapper.toItemDto(entity)),
      summary: this.channelMonitoringMapper.toSummary(snapshot.summary),
      sourceAvailable: snapshot.sourceAvailable,
      lastUpdatedAt: new Date().toISOString(),
    };
  }

  async getEndpoints(): Promise<EndpointMonitoringResponseDto> {
    const snapshot = await this.monitoringRepository.getEndpointSnapshot();
    const entities = this.endpointMonitoringMapper.toEntities(
      snapshot.endpoints,
      snapshot.aorContactsByEndpointId,
    );

    return {
      items: entities.map((entity) => this.endpointMonitoringMapper.toItemDto(entity)),
      summary: this.endpointMonitoringMapper.toSummary(entities),
      sourceAvailable: snapshot.sourceAvailable,
      lastUpdatedAt: new Date().toISOString(),
    };
  }

  getConnectionStatus(): ConnectionStatusResponseDto {
    return {
      ...this.asteriskService.getConnectionStatus(),
      lastUpdatedAt: new Date().toISOString(),
    };
  }

  updateConnectionProfile(profile: AsteriskSshProfile): ConnectionStatusResponseDto {
    return {
      ...this.asteriskService.setActiveProfile(profile),
      lastUpdatedAt: new Date().toISOString(),
    };
  }

  async getPhones(): Promise<PhoneMonitoringResponseDto> {
    const snapshot = await this.monitoringRepository.getPjsipPhoneSnapshot();
    const entities = this.phoneMonitoringMapper.toEntities(snapshot.endpoints, snapshot.contacts);

    return {
      items: entities.map((entity) => this.phoneMonitoringMapper.toItemDto(entity)),
      summary: this.phoneMonitoringMapper.toSummary(entities),
      sourceAvailable: snapshot.sourceAvailable,
      lastUpdatedAt: new Date().toISOString(),
    };
  }
}
