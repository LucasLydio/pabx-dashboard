import {
  AsteriskAvailability,
  MetricDto,
} from '../../../integrations/asterisk/dto/asterisk-health.dto';

export interface DashboardAlertDto {
  message: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface DashboardEventDto {
  description: string;
  occurredAt: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface DashboardResponseDto {
  activeCalls: MetricDto;
  alerts: DashboardAlertDto[];
  asteriskStatus: AsteriskAvailability;
  availableTrunks: MetricDto;
  cpuUsage: MetricDto;
  diskUsage: MetricDto;
  lastUpdatedAt: string;
  offlinePhones: MetricDto;
  ramUsage: MetricDto;
  recentEvents: DashboardEventDto[];
  registeredPhones: MetricDto;
  systemHealth: MetricDto[];
  uptime: MetricDto;
}
