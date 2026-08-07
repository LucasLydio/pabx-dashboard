import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { PollingService } from '../../../core/services/polling.service';
import { DashboardResponse } from '../models/dashboard.model';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private readonly apiService = inject(ApiService);
  private readonly pollingService = inject(PollingService);

  watchDashboard(): Observable<DashboardResponse> {
    return this.pollingService.poll(() => this.apiService.get<DashboardResponse>('/dashboard'));
  }

  fetchDashboard(): Observable<DashboardResponse> {
    return this.apiService.get<DashboardResponse>('/dashboard');
  }
}
