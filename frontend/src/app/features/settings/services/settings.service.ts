import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { PollingService } from '../../../core/services/polling.service';
import { ConnectionStatusResponse, SshProfile } from '../models/connection-status.model';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private readonly apiService = inject(ApiService);
  private readonly pollingService = inject(PollingService);

  watchConnectionStatus(): Observable<ConnectionStatusResponse> {
    return this.pollingService.poll(() =>
      this.apiService.get<ConnectionStatusResponse>('/monitoring/connection'),
    );
  }

  updateProfile(profile: SshProfile): Observable<ConnectionStatusResponse> {
    return this.apiService.patch<ConnectionStatusResponse, { profile: SshProfile }>(
      '/monitoring/connection/profile',
      { profile },
    );
  }
}
