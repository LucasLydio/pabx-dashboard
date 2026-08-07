import { Component, Input } from '@angular/core';

type IconName =
  | 'activity'
  | 'alert'
  | 'bell'
  | 'calls'
  | 'clock'
  | 'dashboard'
  | 'endpoints'
  | 'key'
  | 'more'
  | 'phones'
  | 'refresh'
  | 'search'
  | 'settings'
  | 'shield'
  | 'status'
  | 'user';

const ICONS: Record<IconName, string> = {
  activity: 'M3 12h4l3-8 4 16 3-8h4',
  alert: 'M12 3 21 19H3L12 3z M12 9v4 M12 16h.01',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4',
  calls: 'M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4c0 1-1 2-2 2A16 16 0 0 1 3 6c0-1 1-2 2-2z',
  clock: 'M12 6v6l4 2 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  dashboard: 'M4 13h6V4H4v9z M14 20h6V4h-6v16z M4 20h6v-3H4v3z',
  endpoints: 'M4 6h16v10H4V6z M8 20h8 M12 16v4',
  key: 'M15 7a4 4 0 1 1-2.8 6.8L9 17H6v3H3v-3l5.2-5.2A4 4 0 0 1 15 7z M16 7h.01',
  more: 'M5 12h.01 M12 12h.01 M19 12h.01',
  phones: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M10 18h4',
  refresh: 'M20 6v5h-5 M4 18v-5h5 M18 11a6 6 0 0 0-10-4L4 11 M6 13a6 6 0 0 0 10 4l4-4',
  search: 'M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16z M21 21l-4.3-4.3',
  settings: 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8z M4 12h2 M18 12h2 M12 4v2 M12 18v2 M5.6 5.6 7 7 M18.4 5.6l-7 7',
  shield: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z',
  status: 'M4 12l4 4L20 4 M4 20h16',
  user: 'M20 21a8 8 0 0 0-16 0 M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
};

@Component({
  selector: 'app-icon',
  standalone: true,
  template: `
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path [attr.d]="path" />
    </svg>
  `,
  styles: [
    `
      :host {
        width: 1em;
        height: 1em;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: 0 0 auto;
      }

      svg {
        width: 100%;
        height: 100%;
        display: block;
        fill: none;
        stroke: currentColor;
        stroke-linecap: round;
        stroke-linejoin: round;
        stroke-width: 1.8;
      }
    `,
  ],
})
export class AppIconComponent {
  @Input({ required: true }) name!: IconName;

  protected get path(): string {
    return ICONS[this.name];
  }
}
