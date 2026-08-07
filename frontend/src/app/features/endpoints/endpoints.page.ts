import { DatePipe, NgClass } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AppIconComponent } from '../../shared/components/app-icon/app-icon.component';
import {
  EndpointAorLookupResponse,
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

  protected readonly aorInput = signal('');
  protected readonly data = signal<EndpointAorLookupResponse | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly loading = signal(false);
  protected readonly canSearch = computed(() => this.isValidAor(this.normalizedAor()) && !this.loading());

  protected search(): void {
    const aorId = this.normalizedAor();

    if (!this.isValidAor(aorId) || this.loading()) {
      this.error.set('Use a valid AoR, for example 1100.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.endpointsService
      .lookupAor(aorId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.data.set(data);
          this.error.set(null);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('AoR lookup is unavailable.');
          this.loading.set(false);
        },
      });
  }

  protected updateAorInput(event: Event): void {
    this.aorInput.set((event.target as HTMLInputElement).value);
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

  private normalizedAor(): string {
    return this.aorInput().trim().replace(/^aor\s+/i, '').replace(/[<>]/g, '');
  }

  private isValidAor(value: string): boolean {
    return /^[A-Za-z0-9_.@-]{1,128}$/.test(value);
  }
}
