# PBX Dashboard Backend

Read-only NestJS API for monitoring an Asterisk 21 PBX over SSH.

## Run

```bash
npm install
npm run start:dev
```

## Environment

```bash
PORT=3000
CORS_ORIGIN=http://localhost:4200
ASTERISK_SSH_ENABLED=true
ASTERISK_SSH_HOST=pbx.example.internal
ASTERISK_SSH_PORT=22
ASTERISK_SSH_PROFILE=monitor
ASTERISK_SSH_MONITOR_USERNAME=monitor
ASTERISK_SSH_MONITOR_PASSWORD=monitor
ASTERISK_SSH_ADMIN_USERNAME=admin-user
ASTERISK_SSH_ADMIN_PASSWORD=admin-password
ASTERISK_SSH_COMMAND_TIMEOUT_MS=8000
ASTERISK_SSH_CONNECT_TIMEOUT_MS=8000
```

The dashboard only executes predefined read-only commands. It never accepts a shell command from a client.

Password authentication is supported and private keys are optional. The Settings page can switch between `monitor` and `admin` profiles at runtime, but credentials stay server-side in environment variables.

## Local Development Without PBX SSH

`ASTERISK_SSH_ENABLED` defaults to `false`.

The legacy variables `ASTERISK_SSH_USERNAME`, `ASTERISK_SSH_PASSWORD`, and `ASTERISK_SSH_PRIVATE_KEY_PATH` still work as a fallback. When SSH monitoring is disabled, or when credentials are not available yet, the API returns typed, safe placeholder monitoring responses instead of exposing filesystem or SSH errors.

Implemented endpoints:

- `GET /dashboard`
- `GET /monitoring/channels`
- `GET /monitoring/connection`
- `PATCH /monitoring/connection/profile`
- `GET /monitoring/endpoints`
- `GET /monitoring/phones`

`GET /monitoring/endpoints` enriches each parsed PJSIP endpoint with safe AoR contact details from `pjsip show aor <endpointId>` when available.

## Test

```bash
npm test
```
