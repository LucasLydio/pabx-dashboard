import { DatePipe, NgClass } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AppIconComponent } from '../../shared/components/app-icon/app-icon.component';
import {
  PhoneMonitoringItem,
  PhoneMonitoringResponse,
  PhoneRegistrationState,
} from './models/phone-monitoring.model';
import { PhonesService } from './services/phones.service';

@Component({
  selector: 'app-phones-page',
  standalone: true,
  imports: [DatePipe, NgClass, AppIconComponent],
  templateUrl: './phones.page.html',
  styleUrl: './phones.page.scss',
})
export class PhonesPage {
  private readonly destroyRef = inject(DestroyRef);
  private readonly phonesService = inject(PhonesService);

  protected readonly data = signal<PhoneMonitoringResponse | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly loading = signal(true);
  protected readonly sortedPhones = computed<PhoneMonitoringItem[]>(() => this.data()?.items ?? []);

  constructor() {
    this.phonesService
      .watchPhones()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.data.set(data);
          this.error.set(null);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Phone monitoring data is unavailable.');
          this.loading.set(false);
        },
      });
  }

  protected stateLabel(state: PhoneRegistrationState): string {
    const labels: Record<PhoneRegistrationState, string> = {
      registered: 'Registered',
      offline: 'Offline',
      unknown: 'Unknown',
    };

    return labels[state];
  }

  protected latencyLabel(phone: PhoneMonitoringItem): string {
    return phone.latencyMs === null ? 'Unavailable' : `${phone.latencyMs} ms`;
  }
}
