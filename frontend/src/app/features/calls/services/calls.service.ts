import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { PollingService } from '../../../core/services/polling.service';
import { CallMonitoringResponse } from '../models/calls-monitoring.model';

@Injectable({
  providedIn: 'root',
})
export class CallsService {
  private readonly apiService = inject(ApiService);
  private readonly pollingService = inject(PollingService);

  watchCalls(): Observable<CallMonitoringResponse> {
    return this.pollingService.poll(() =>
      this.apiService.get<CallMonitoringResponse>('/monitoring/channels'),
    );
  }
}
