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
  activity:
    'M3 12h3.2l2.1-5.5 3.6 11 2.6-7.5 2.1 4H21',

  alert:
    'M12 3.5 21 19.5H3L12 3.5z M12 9v4.5 M12 17h.01',

  bell:
    'M6.5 10a5.5 5.5 0 0 1 11 0v3c0 1.4.5 2.4 1.5 3.5H5c1-1.1 1.5-2.1 1.5-3.5v-3 M9.5 19.5c.6.7 1.4 1 2.5 1s1.9-.3 2.5-1',

  calls:
    'M6.5 4h3l1.5 4.2-2.2 1.5a12.5 12.5 0 0 0 5.5 5.5l1.5-2.2 4.2 1.5v3c0 1.1-.9 2-2 2C10.5 19.5 4.5 13.5 4.5 6c0-1.1.9-2 2-2z M15.5 5.5a4.5 4.5 0 0 1 3 3 M15.5 2.5a7.5 7.5 0 0 1 6 6',

  clock:
    'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z M12 7.5V12l3.2 2',

  dashboard:
    'M4 4.5h7v6H4z M14 4.5h6v9h-6z M4 13.5h7v6H4z M14 16.5h6v3h-6z',

  endpoints:
    'M12 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4z M5 17a2 2 0 1 1 0 4 2 2 0 0 1 0-4z M19 17a2 2 0 1 1 0 4 2 2 0 0 1 0-4z M12 7.5v4 M12 11.5H7a2 2 0 0 0-2 2V17 M12 11.5h5a2 2 0 0 1 2 2V17',

  key:
    'M8.5 4.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9z M12.5 9H21v3h-2.5v2H16v2h-2.5',

  more:
    'M6 12h.01 M12 12h.01 M18 12h.01',

  phones:
    'M5 3.5h9v17H5z M8 17.5h3 M17 6h3v12h-3 M18.5 15.5h.01',

  refresh:
    'M20 7v5h-5 M4 17v-5h5 M18.4 10a7 7 0 0 0-12-2.5L4 10 M5.6 14a7 7 0 0 0 12 2.5L20 14',

  search:
    'M10.5 4.5a6 6 0 1 1 0 12 6 6 0 0 1 0-12z M15 15l4.5 4.5',

  settings:
    'M10 3.5h4l.4 2c.4.1.8.3 1.2.5l1.7-1.1 2.8 2.8L19 9.4c.2.4.4.8.5 1.2l2 .4v4l-2 .4c-.1.4-.3.8-.5 1.2l1.1 1.7-2.8 2.8-1.7-1.1c-.4.2-.8.4-1.2.5l-.4 2h-4l-.4-2c-.4-.1-.8-.3-1.2-.5l-1.7 1.1-2.8-2.8L5 16.6c-.2-.4-.4-.8-.5-1.2l-2-.4v-4l2-.4c.1-.4.3-.8.5-1.2L3.9 7.7l2.8-2.8L8.4 6c.4-.2.8-.4 1.2-.5l.4-2z M12 8.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z',

  shield:
    'M12 3.5 19 6v5.3c0 4.4-2.6 7.6-7 9.2-4.4-1.6-7-4.8-7-9.2V6l7-2.5z M8.5 12.2l2.2 2.2 4.8-4.8',

  status:
    'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z M8.2 12.3l2.5 2.5 5.1-5.3',

  user:
    'M12 4a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z M5 20c.7-4 3.2-6 7-6s6.3 2 7 6',
};

@Component({
  selector: 'app-icon',
  standalone: true,
  template: `
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path [attr.d]="path" />
    </svg>
  `,
  styles: [
    `
      :host {
        width: 1.34rem !important;
        height: 1.34rem !important;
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
        stroke-width: 1.75;
        stroke-linecap: round;
        stroke-linejoin: round;

        overflow: visible;
      }

      path {
        vector-effect: non-scaling-stroke;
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
