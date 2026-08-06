import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

interface NavigationItem {
  label: string;
  path: string;
  disabled?: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  protected readonly navigation: NavigationItem[] = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Calls', path: '/calls' },
    { label: 'Phones', path: '/phones' },
    { label: 'Endpoints', path: '/endpoints' },
    { label: 'Extensions', path: '/extensions', disabled: true },
    { label: 'Trunks', path: '/trunks', disabled: true },
    { label: 'Queues', path: '/queues', disabled: true },
    { label: 'System', path: '/system', disabled: true },
    { label: 'Logs', path: '/logs', disabled: true },
    { label: 'Settings', path: '/settings' },
  ];
}
