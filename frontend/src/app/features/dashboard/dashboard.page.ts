import { DatePipe, NgClass } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AppIconComponent } from '../../shared/components/app-icon/app-icon.component';
import { DashboardMetric, DashboardResponse } from './models/dashboard.model';
import { DashboardService } from './services/dashboard.service';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [DatePipe, NgClass, RouterLink, AppIconComponent],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.scss',
})
export class DashboardPage {
  private readonly dashboardService = inject(DashboardService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly dashboard = signal<DashboardResponse | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly refreshing = signal(false);
  protected readonly toast = signal<string | null>(null);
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
          this.showToast('Dashboard data unavailable');
        },
      });
  }

  protected refreshNow(): void {
    if (this.refreshing()) {
      return;
    }

    this.refreshing.set(true);
    this.dashboardService.fetchDashboard().subscribe({
      next: (dashboard) => {
        this.dashboard.set(dashboard);
        this.error.set(null);
        this.refreshing.set(false);
        this.showToast('Dashboard refreshed');
      },
      error: () => {
        this.error.set('Dashboard data is unavailable.');
        this.refreshing.set(false);
        this.showToast('Refresh failed');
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

  protected statusLabel(status: DashboardMetric['status']): string {
    const labels: Record<DashboardMetric['status'], string> = {
      ok: 'Good',
      warning: 'Watch',
      critical: 'Critical',
      unknown: 'Unknown',
    };

    return labels[status];
  }

  private showToast(message: string): void {
    this.toast.set(message);
    window.setTimeout(() => this.toast.set(null), 2400);
  }
}
