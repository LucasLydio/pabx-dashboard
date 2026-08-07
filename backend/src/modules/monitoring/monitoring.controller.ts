import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { UpdateSshProfileDto } from '../../integrations/asterisk/dto/update-ssh-profile.dto';
import { ChannelMonitoringResponseDto } from './dto/channel-monitoring-response.dto';
import { ConnectionStatusResponseDto } from './dto/connection-status-response.dto';
import { EndpointAorLookupResponseDto } from './dto/endpoint-aor-lookup-response.dto';
import { EndpointMonitoringResponseDto } from './dto/endpoint-monitoring-response.dto';
import { PhoneMonitoringResponseDto } from './dto/phone-monitoring-response.dto';
import { MonitoringService } from './monitoring.service';

@Controller('monitoring')
export class MonitoringController {
  constructor(private readonly monitoringService: MonitoringService) {}

  @Get('channels')
  getChannels(): Promise<ChannelMonitoringResponseDto> {
    return this.monitoringService.getChannels();
  }

  @Get('endpoints')
  getEndpoints(): Promise<EndpointMonitoringResponseDto> {
    return this.monitoringService.getEndpoints();
  }

  @Get('endpoints/aor/:aorId')
  getEndpointAor(
    @Param('aorId') aorId: string,
  ): Promise<EndpointAorLookupResponseDto> {
    return this.monitoringService.getEndpointAor(aorId);
  }

  @Get('connection')
  getConnectionStatus(): ConnectionStatusResponseDto {
    return this.monitoringService.getConnectionStatus();
  }

  @Patch('connection/profile')
  updateConnectionProfile(
    @Body() dto: UpdateSshProfileDto,
  ): ConnectionStatusResponseDto {
    return this.monitoringService.updateConnectionProfile(dto.profile);
  }

  @Get('phones')
  getPhones(): Promise<PhoneMonitoringResponseDto> {
    return this.monitoringService.getPhones();
  }
}
