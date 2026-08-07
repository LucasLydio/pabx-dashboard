import { DatePipe, NgClass } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AppIconComponent } from '../../shared/components/app-icon/app-icon.component';
import { CallMonitoringItem, CallMonitoringResponse } from './models/calls-monitoring.model';
import { CallsService } from './services/calls.service';

@Component({
  selector: 'app-calls-page',
  standalone: true,
  imports: [DatePipe, NgClass, AppIconComponent],
  templateUrl: './calls.page.html',
  styleUrl: './calls.page.scss',
})
export class CallsPage {
  private readonly callsService = inject(CallsService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly data = signal<CallMonitoringResponse | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly loading = signal(true);

  constructor() {
    this.callsService
      .watchCalls()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.data.set(data);
          this.error.set(null);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Calls monitoring data is unavailable.');
          this.loading.set(false);
        },
      });
  }

  protected applicationLabel(call: CallMonitoringItem): string {
    if (!call.application) {
      return 'Unavailable';
    }

    if (!call.applicationData) {
      return call.application;
    }

    return `${call.application}(${call.applicationData})`;
  }
}
