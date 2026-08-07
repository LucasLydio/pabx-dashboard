import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { EndpointAorLookupResponse } from '../models/endpoint-monitoring.model';

@Injectable({
  providedIn: 'root',
})
export class EndpointsService {
  private readonly apiService = inject(ApiService);

  lookupAor(aorId: string): Observable<EndpointAorLookupResponse> {
    return this.apiService.get<EndpointAorLookupResponse>(
      `/monitoring/endpoints/aor/${encodeURIComponent(aorId)}`,
    );
  }
}
