import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { PollingService } from '../../../core/services/polling.service';
import { PhoneMonitoringResponse } from '../models/phone-monitoring.model';

@Injectable({
  providedIn: 'root',
})
export class PhonesService {
  private readonly apiService = inject(ApiService);
  private readonly pollingService = inject(PollingService);

  watchPhones(): Observable<PhoneMonitoringResponse> {
    return this.pollingService.poll(() =>
      this.apiService.get<PhoneMonitoringResponse>('/monitoring/phones'),
    );
  }
}
