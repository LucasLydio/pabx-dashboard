import { inject, Injectable } from '@angular/core';
import { Observable, shareReplay, switchMap, timer } from 'rxjs';
import { APP_CONFIG } from '../config/app-config';

@Injectable({
  providedIn: 'root',
})
export class PollingService {
  private readonly config = inject(APP_CONFIG);

  poll<TResponse>(
    requestFactory: () => Observable<TResponse>,
    intervalMs = this.config.pollingIntervalMs,
  ): Observable<TResponse> {
    return timer(0, intervalMs).pipe(
      switchMap(() => requestFactory()),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
  }
}
