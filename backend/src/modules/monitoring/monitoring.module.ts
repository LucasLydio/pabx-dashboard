import { Module } from '@nestjs/common';
import { AsteriskModule } from '../../integrations/asterisk/asterisk.module';
import { ChannelMonitoringMapper } from './mappers/channel-monitoring.mapper';
import { EndpointMonitoringMapper } from './mappers/endpoint-monitoring.mapper';
import { PhoneMonitoringMapper } from './mappers/phone-monitoring.mapper';
import { MonitoringController } from './monitoring.controller';
import { MonitoringService } from './monitoring.service';
import { MONITORING_REPOSITORY } from './interfaces/monitoring.repository.interface';
import { AsteriskMonitoringRepository } from './repositories/asterisk-monitoring.repository';

@Module({
  imports: [AsteriskModule],
  controllers: [MonitoringController],
  providers: [
    MonitoringService,
    ChannelMonitoringMapper,
    EndpointMonitoringMapper,
    PhoneMonitoringMapper,
    {
      provide: MONITORING_REPOSITORY,
      useClass: AsteriskMonitoringRepository,
    },
  ],
})
export class MonitoringModule {}
