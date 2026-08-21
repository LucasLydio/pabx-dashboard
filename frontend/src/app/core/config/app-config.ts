import { InjectionToken } from '@angular/core';
import { environment } from '../../../environments/production'; // This will be replaced dynamically

export interface AppConfig {
  apiBaseUrl: string;
  pollingIntervalMs: number;
}

export const APP_CONFIG = new InjectionToken<AppConfig>('APP_CONFIG', {
  providedIn: 'root',
  factory: () => ({
    apiBaseUrl: environment.production
      ? 'http://10.232.48.35:3000'
      : 'http://localhost:3000',
    pollingIntervalMs: 10_000,
  }),
});
