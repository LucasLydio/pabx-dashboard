import { DatePipe, NgClass } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AppIconComponent } from '../../shared/components/app-icon/app-icon.component';
import {
  ConnectionChecklistItem,
  ConnectionStatusResponse,
  PrivateKeyReadiness,
  SshAuthMethod,
  SshProfile,
} from './models/connection-status.model';
import { SettingsService } from './services/settings.service';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [DatePipe, NgClass, AppIconComponent],
  templateUrl: './settings.page.html',
  styleUrl: './settings.page.scss',
})
export class SettingsPage {
  private readonly destroyRef = inject(DestroyRef);
  private readonly settingsService = inject(SettingsService);

  protected readonly data = signal<ConnectionStatusResponse | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly loading = signal(true);
  protected readonly switchingProfile = signal<SshProfile | null>(null);
  protected readonly checklist = computed<ConnectionChecklistItem[]>(() => {
    const data = this.data();

    if (!data) {
      return [];
    }

    return [
      { label: 'Profile configured', ready: data.profileConfigured, value: this.yesNo(data.profileConfigured) },
      { label: 'Active profile', ready: true, value: this.profileLabel(data.activeProfile) },
      { label: 'Auth method', ready: data.authMethod !== 'not_configured', value: this.authMethodLabel(data.authMethod) },
      { label: 'SSH enabled', ready: data.sshEnabled, value: this.yesNo(data.sshEnabled) },
      { label: 'Host configured', ready: data.hostConfigured, value: this.yesNo(data.hostConfigured) },
      {
        label: 'Username configured',
        ready: data.usernameConfigured,
        value: this.yesNo(data.usernameConfigured),
      },
      {
        label: 'Authentication configured',
        ready: data.authenticationConfigured,
        value: this.yesNo(data.authenticationConfigured),
      },
      {
        label: 'Private key readable',
        ready: data.privateKeyReadable !== 'not_readable',
        value: this.privateKeyLabel(data.privateKeyReadable),
      },
    ];
  });

  constructor() {
    this.settingsService
      .watchConnectionStatus()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.data.set(data);
          this.error.set(null);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Connection status is unavailable.');
          this.loading.set(false);
        },
      });
  }

  protected statusLabel(data: ConnectionStatusResponse): string {
    return data.status === 'ready' ? 'Ready' : 'Not Configured';
  }

  protected profileLabel(profile: SshProfile): string {
    return profile === 'admin' ? 'Admin' : 'Monitor';
  }

  protected switchProfile(profile: SshProfile): void {
    const current = this.data();

    if (!current || current.activeProfile === profile || this.switchingProfile()) {
      return;
    }

    this.switchingProfile.set(profile);
    this.settingsService.updateProfile(profile).subscribe({
      next: (data) => {
        this.data.set(data);
        this.error.set(null);
        this.switchingProfile.set(null);
      },
      error: () => {
        this.error.set('Unable to switch SSH profile.');
        this.switchingProfile.set(null);
      },
    });
  }

  protected isSwitching(profile: SshProfile): boolean {
    return this.switchingProfile() === profile;
  }

  protected authMethodLabel(value: SshAuthMethod): string {
    const labels: Record<SshAuthMethod, string> = {
      not_configured: 'Not configured',
      password: 'Password',
      private_key: 'Private key',
    };

    return labels[value];
  }

  private yesNo(value: boolean): string {
    return value ? 'Yes' : 'No';
  }

  private privateKeyLabel(value: PrivateKeyReadiness): string {
    const labels: Record<PrivateKeyReadiness, string> = {
      not_used: 'Not used',
      readable: 'Readable',
      not_readable: 'Not readable',
    };

    return labels[value];
  }
}
