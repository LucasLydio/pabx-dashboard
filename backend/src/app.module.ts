import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from './config/configuration';
import { LoggingModule } from './common/logging/logging.module';
import { AsteriskModule } from './integrations/asterisk/asterisk.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { MonitoringModule } from './modules/monitoring/monitoring.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    LoggingModule,
    AsteriskModule,
    DashboardModule,
    MonitoringModule,
  ],
})
export class AppModule {}
