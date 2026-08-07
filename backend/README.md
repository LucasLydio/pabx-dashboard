# PBX Dashboard Backend

Read-only NestJS API for monitoring an Asterisk 21 PBX over SSH.

The backend is responsible for SSH access, command whitelisting, parsing Asterisk output, and returning safe DTOs to the frontend.

## Run

```bash
npm install
npm run start:dev
```

Production-style build/run:

```bash
npm run build
npm run start
```

## Environment

Create `backend/.env` locally. Do not commit real credentials.

```env
PORT=3000
CORS_ORIGIN=http://localhost:4200

ASTERISK_SSH_ENABLED=true
ASTERISK_SSH_HOST=192.168.0.10
ASTERISK_SSH_PORT=12345
ASTERISK_SSH_PROFILE=monitor

ASTERISK_SSH_MONITOR_USERNAME=monitor
ASTERISK_SSH_MONITOR_PASSWORD=monitor
ASTERISK_SSH_ADMIN_USERNAME=admin-user
ASTERISK_SSH_ADMIN_PASSWORD=admin-password

ASTERISK_SSH_CONNECT_TIMEOUT_MS=8000
ASTERISK_SSH_COMMAND_TIMEOUT_MS=8000
ASTERISK_COMMAND_CACHE_TTL_MS=10000
ASTERISK_SSH_MAX_CONCURRENCY=2
```

`ASTERISK_SSH_HOST` must be only the host/IP. Put custom ports in `ASTERISK_SSH_PORT`.

## Secrets

Required for SSH password mode:

- `ASTERISK_SSH_MONITOR_USERNAME`
- `ASTERISK_SSH_MONITOR_PASSWORD`
- `ASTERISK_SSH_ADMIN_USERNAME`
- `ASTERISK_SSH_ADMIN_PASSWORD`

The Settings page can switch between `monitor` and `admin` profiles at runtime, but credentials stay server-side in environment variables.

Legacy fallback variables still work:

- `ASTERISK_SSH_USERNAME`
- `ASTERISK_SSH_PASSWORD`
- `ASTERISK_SSH_PRIVATE_KEY_PATH`

Private keys are optional. Password authentication is currently the expected path.

## Asterisk CLI Access

Asterisk CLI commands are executed through sudo:

```bash
sudo -S -p "" asterisk -rx "pjsip show endpoints"
```

The backend sends the configured SSH password through stdin for sudo commands. If the PBX user cannot run sudo, the logs will show sudo permission/password errors.

For a harder production setup, consider a restricted sudoers rule for the exact Asterisk command path or a PBX-side read-only monitoring script.

## Load Controls

The backend has two load controls:

- `ASTERISK_COMMAND_CACHE_TTL_MS`: caches successful command results, default `10000`.
- `ASTERISK_SSH_MAX_CONCURRENCY`: limits real SSH commands running at the same time, default `2`.

If the PBX is slow or SSH timeouts appear, try:

```env
ASTERISK_COMMAND_CACHE_TTL_MS=20000
ASTERISK_SSH_MAX_CONCURRENCY=1
```

## Endpoints

Implemented endpoints:

- `GET /dashboard`
- `GET /monitoring/channels`
- `GET /monitoring/connection`
- `PATCH /monitoring/connection/profile`
- `GET /monitoring/endpoints`
- `GET /monitoring/endpoints/aor/:aorId`
- `GET /monitoring/phones`

The frontend Endpoints page uses `GET /monitoring/endpoints/aor/:aorId` for manual AoR debugging and does not automatically load every endpoint.

## Test

```bash
npm test
```

## Future Goals

- Add production service examples.
- Add stricter sudo/command-path configuration.
- Add stale cache fallback for slow PBX responses.
- Consider AMI or a PBX-side monitoring script for lower SSH overhead.
