import { DatePipe, NgClass } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AppIconComponent } from '../../shared/components/app-icon/app-icon.component';
import {
  EndpointAvailability,
  EndpointClassification,
  EndpointMonitoringResponse,
  RttQuality,
} from './models/endpoint-monitoring.model';
import { EndpointsService } from './services/endpoints.service';

@Component({
  selector: 'app-endpoints-page',
  standalone: true,
  imports: [DatePipe, NgClass, AppIconComponent],
  templateUrl: './endpoints.page.html',
  styleUrl: './endpoints.page.scss',
})
export class EndpointsPage {
  private readonly destroyRef = inject(DestroyRef);
  private readonly endpointsService = inject(EndpointsService);

  protected readonly data = signal<EndpointMonitoringResponse | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly loading = signal(true);

  constructor() {
    this.endpointsService
      .watchEndpoints()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.data.set(data);
          this.error.set(null);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Endpoint monitoring data is unavailable.');
          this.loading.set(false);
        },
      });
  }

  protected availabilityLabel(availability: EndpointAvailability): string {
    const labels: Record<EndpointAvailability, string> = {
      available: 'Available',
      unavailable: 'Unavailable',
      unknown: 'Unknown',
    };

    return labels[availability];
  }

  protected classificationLabel(classification: EndpointClassification): string {
    return classification === 'extension' ? 'Extension' : 'Trunk or Service';
  }

  protected rttLabel(rttMs: number | null): string {
    return rttMs === null ? 'Unavailable' : `${rttMs} ms`;
  }

  protected qualityLabel(quality: RttQuality): string {
    const labels: Record<RttQuality, string> = {
      good: 'Good',
      warning: 'Warning',
      critical: 'Critical',
      unknown: 'Unknown',
    };

    return labels[quality];
  }
}
