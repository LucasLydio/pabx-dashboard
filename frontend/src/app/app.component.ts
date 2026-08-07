import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AppIconComponent } from './shared/components/app-icon/app-icon.component';

interface NavigationItem {
  icon: 'calls' | 'dashboard' | 'endpoints' | 'phones' | 'settings';
  label: string;
  path: string;
  section: 'main' | 'utility';
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, AppIconComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  protected readonly navigation: NavigationItem[] = [
    { icon: 'dashboard', label: 'Dashboard', path: '/dashboard', section: 'main' },
    { icon: 'calls', label: 'Calls', path: '/calls', section: 'main' },
    { icon: 'phones', label: 'Phones', path: '/phones', section: 'main' },
    { icon: 'endpoints', label: 'Endpoints', path: '/endpoints', section: 'main' },
    { icon: 'settings', label: 'Settings', path: '/settings', section: 'utility' },
  ];

  protected readonly mainNavigation = this.navigation.filter((item) => item.section === 'main');
  protected readonly utilityNavigation = this.navigation.filter((item) => item.section === 'utility');
}
