# PBX Dashboard Frontend

Angular standalone UI for the read-only Asterisk PBX monitoring dashboard.

## Run

```bash
npm install
npm start
```

The app runs at:

```text
http://127.0.0.1:4200
```

The backend API defaults to:

```text
http://localhost:3000
```

This value is currently defined in `src/app/core/config/app-config.ts`.

## Pages

- Dashboard: overview of PBX and Linux resource metrics.
- Calls: active channels and call counters.
- Phones: PJSIP phone registration/contact monitoring.
- Endpoints: manual AoR lookup for debugging IP address, qualify status, RTT, and contact URI.
- Settings: SSH connection status and profile switch between `monitor` and `admin`.

## Polling Behavior

Most dashboard pages poll the backend every 10 seconds through `PollingService`.

The Endpoints page is intentionally different. It does not auto-load all endpoints. It only calls the backend when the user searches one AoR, for example:

```text
1100
aor 1100
<1100>
```

This avoids opening many SSH/Asterisk CLI calls at once while debugging.

## Secrets

The frontend does not store or receive SSH credentials.

All PBX secrets must stay in `backend/.env`:

- SSH host and port
- monitor username/password
- admin username/password
- cache/concurrency tuning

## Build

```bash
npm run build
```

The build currently shows a Bootstrap Sass `@import` deprecation warning. It does not block compilation.

## Future Goals

- Move runtime frontend config out of source for easier deployment.
- Add clearer stale-data UI when backend cache is serving older values.
- Add route guards when authentication is introduced.
- Improve mobile density for operational use.
