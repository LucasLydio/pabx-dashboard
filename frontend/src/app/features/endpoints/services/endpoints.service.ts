import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { PollingService } from '../../../core/services/polling.service';
import { EndpointMonitoringResponse } from '../models/endpoint-monitoring.model';

@Injectable({
  providedIn: 'root',
})
export class EndpointsService {
  private readonly apiService = inject(ApiService);
  private readonly pollingService = inject(PollingService);

  watchEndpoints(): Observable<EndpointMonitoringResponse> {
    return this.pollingService.poll(() =>
      this.apiService.get<EndpointMonitoringResponse>('/monitoring/endpoints'),
    );
  }
}
