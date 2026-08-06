import { Injectable } from '@nestjs/common';
import { MetricDto } from '../../../integrations/asterisk/dto/asterisk-health.dto';
import { DashboardSnapshotEntity } from '../entities/dashboard-snapshot.entity';
import {
  DashboardAlertDto,
  DashboardResponseDto,
} from '../dto/dashboard-response.dto';

@Injectable()
export class DashboardMapper {
  toResponse(snapshot: DashboardSnapshotEntity): DashboardResponseDto {
    const registeredPhones = snapshot.contacts.filter((contact) =>
      this.isReachable(contact.status),
    ).length;
    const numericEndpoints = snapshot.endpoints.filter((endpoint) => endpoint.isNumericExtension);
    const offlinePhones = Math.max(numericEndpoints.length - registeredPhones, 0);
    const availableTrunks = snapshot.endpoints.filter(
      (endpoint) => !endpoint.isNumericExtension && this.isReachable(endpoint.status),
    ).length;
    const alerts = this.createAlerts(
      snapshot.isOnline,
      offlinePhones,
      snapshot.resources.diskUsagePercent,
    );
    const timestamp = new Date().toISOString();

    return {
      asteriskStatus: snapshot.isOnline ? 'online' : 'offline',
      uptime: this.textMetric('Uptime', snapshot.uptime.systemUptime ?? 'Unavailable'),
      activeCalls: this.countMetric('Active Calls', snapshot.channels.activeCalls),
      registeredPhones: this.countMetric('Registered Phones', registeredPhones),
      offlinePhones: this.countMetric(
        'Offline Phones',
        offlinePhones,
        offlinePhones > 0 ? 'warning' : 'ok',
      ),
      availableTrunks: this.countMetric('Available Trunks', availableTrunks),
      cpuUsage: this.percentMetric('CPU Usage', snapshot.resources.cpuUsagePercent),
      ramUsage: this.percentMetric('RAM Usage', snapshot.resources.memoryUsagePercent),
      diskUsage: this.percentMetric('Disk Usage', snapshot.resources.diskUsagePercent),
      recentEvents: alerts.map((alert) => ({
        description: alert.message,
        severity: alert.severity,
        occurredAt: timestamp,
      })),
      systemHealth: [
        this.textMetric('Last Reload', snapshot.uptime.lastReload ?? 'Unavailable'),
        this.textMetric(
          'Load Average',
          snapshot.resources.loadAverage1m === null
            ? 'Unavailable'
            : snapshot.resources.loadAverage1m.toFixed(2),
        ),
        this.countMetric('Active Channels', snapshot.channels.activeChannels),
      ],
      alerts,
      lastUpdatedAt: timestamp,
    };
  }

  private createAlerts(
    isOnline: boolean,
    offlinePhones: number,
    diskUsagePercent: number | null,
  ): DashboardAlertDto[] {
    const alerts: DashboardAlertDto[] = [];

    if (!isOnline) {
      alerts.push({
        severity: 'critical',
        message: 'PBX connection is not configured yet.',
      });
    }

    if (offlinePhones > 0) {
      alerts.push({
        severity: 'warning',
        message: `${offlinePhones} phone${offlinePhones === 1 ? '' : 's'} currently offline.`,
      });
    }

    if (diskUsagePercent !== null && diskUsagePercent >= 85) {
      alerts.push({
        severity: diskUsagePercent >= 95 ? 'critical' : 'warning',
        message: `Disk usage is at ${diskUsagePercent}%.`,
      });
    }

    if (alerts.length === 0) {
      alerts.push({
        severity: 'info',
        message: 'No operational alerts detected.',
      });
    }

    return alerts;
  }

  private isReachable(status: string): boolean {
    return ['avail', 'available', 'reachable', 'ok', 'online', 'not in use'].includes(
      status.toLowerCase(),
    );
  }

  private countMetric(label: string, value: number, status: MetricDto['status'] = 'ok'): MetricDto {
    return {
      label,
      value,
      unit: 'count',
      status,
    };
  }

  private percentMetric(label: string, value: number | null): MetricDto {
    return {
      label,
      value,
      unit: '%',
      status: this.metricStatus(value),
    };
  }

  private textMetric(label: string, value: string): MetricDto {
    return {
      label,
      value,
      unit: 'text',
      status: value === 'Unavailable' ? 'unknown' : 'ok',
    };
  }

  private metricStatus(value: number | null): MetricDto['status'] {
    if (value === null) {
      return 'unknown';
    }

    if (value >= 95) {
      return 'critical';
    }

    if (value >= 85) {
      return 'warning';
    }

    return 'ok';
  }
}
