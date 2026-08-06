import { Routes } from '@angular/router';
import { CallsPage } from './features/calls/calls.page';
import { DashboardPage } from './features/dashboard/dashboard.page';
import { EndpointsPage } from './features/endpoints/endpoints.page';
import { PhonesPage } from './features/phones/phones.page';
import { SettingsPage } from './features/settings/settings.page';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard',
  },
  {
    path: 'dashboard',
    component: DashboardPage,
  },
  {
    path: 'calls',
    component: CallsPage,
  },
  {
    path: 'endpoints',
    component: EndpointsPage,
  },
  {
    path: 'phones',
    component: PhonesPage,
  },
  {
    path: 'settings',
    component: SettingsPage,
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
