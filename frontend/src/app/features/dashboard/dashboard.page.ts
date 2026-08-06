import { DatePipe, NgClass } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DashboardMetric, DashboardResponse } from './models/dashboard.model';
import { DashboardService } from './services/dashboard.service';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [DatePipe, NgClass],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.scss',
})
export class DashboardPage {
  private readonly dashboardService = inject(DashboardService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly dashboard = signal<DashboardResponse | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly metricCards = computed<DashboardMetric[]>(() => {
    const dashboard = this.dashboard();

    if (!dashboard) {
      return [];
    }

    return [
      {
        label: 'Asterisk Status',
        value: dashboard.asteriskStatus === 'online' ? 'Online' : 'Offline',
        unit: 'text',
        status: dashboard.asteriskStatus === 'online' ? 'ok' : 'critical',
      },
      dashboard.uptime,
      dashboard.activeCalls,
      dashboard.registeredPhones,
      dashboard.offlinePhones,
      dashboard.availableTrunks,
      dashboard.cpuUsage,
      dashboard.ramUsage,
      dashboard.diskUsage,
    ];
  });

  constructor() {
    this.dashboardService
      .watchDashboard()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (dashboard) => {
          this.dashboard.set(dashboard);
          this.error.set(null);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Dashboard data is unavailable.');
          this.loading.set(false);
        },
      });
  }

  protected formatMetric(metric: DashboardMetric): string {
    if (metric.value === null) {
      return 'Unavailable';
    }

    if (metric.unit === '%') {
      return `${metric.value}%`;
    }

    return String(metric.value);
  }
}
