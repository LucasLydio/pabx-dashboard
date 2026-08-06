import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APP_CONFIG } from '../config/app-config';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly httpClient = inject(HttpClient);
  private readonly config = inject(APP_CONFIG);

  get<TResponse>(path: string): Observable<TResponse> {
    return this.httpClient.get<TResponse>(`${this.config.apiBaseUrl}${path}`);
  }

  patch<TResponse, TBody>(path: string, body: TBody): Observable<TResponse> {
    return this.httpClient.patch<TResponse>(`${this.config.apiBaseUrl}${path}`, body);
  }
}
