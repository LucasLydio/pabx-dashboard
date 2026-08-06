import { Module } from '@nestjs/common';
import { AsteriskModule } from '../../integrations/asterisk/asterisk.module';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { DASHBOARD_REPOSITORY } from './interfaces/dashboard.repository.interface';
import { DashboardMapper } from './mappers/dashboard.mapper';
import { AsteriskDashboardRepository } from './repositories/asterisk-dashboard.repository';

@Module({
  imports: [AsteriskModule],
  controllers: [DashboardController],
  providers: [
    DashboardService,
    DashboardMapper,
    {
      provide: DASHBOARD_REPOSITORY,
      useClass: AsteriskDashboardRepository,
    },
  ],
})
export class DashboardModule {}
