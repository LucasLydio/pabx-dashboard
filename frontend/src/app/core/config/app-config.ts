import { InjectionToken } from '@angular/core';

export interface AppConfig {
  apiBaseUrl: string;
  pollingIntervalMs: number;
}

export const APP_CONFIG = new InjectionToken<AppConfig>('APP_CONFIG', {
  providedIn: 'root',
  factory: () => ({
    apiBaseUrl: 'http://localhost:3000',
    pollingIntervalMs: 10_000,
  }),
});
