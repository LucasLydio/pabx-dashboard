# PBX Dashboard

Read-only Asterisk 21 monitoring dashboard with a NestJS backend and Angular frontend.

The project connects to the PBX through SSH and executes only predefined monitoring commands. It does not expose arbitrary shell execution to the browser.

## Structure

- `backend/`: NestJS API that runs whitelisted Asterisk/Linux monitoring commands over SSH.
- `frontend/`: Angular standalone dashboard UI.

## Quick Start

Install and run the backend:

```bash
cd backend
npm install
npm run start:dev
```

Install and run the frontend in another terminal:

```bash
cd frontend
npm install
npm start
```

Defaults:

- Backend: `http://localhost:3000`
- Frontend: `http://127.0.0.1:4200`

## Required Secrets

Backend secrets live in `backend/.env`. Do not commit that file.

Minimum PBX SSH configuration:

```env
ASTERISK_SSH_ENABLED=true
ASTERISK_SSH_HOST=111.111.0.10
ASTERISK_SSH_PORT=12345
ASTERISK_SSH_PROFILE=monitor
ASTERISK_SSH_MONITOR_USERNAME=monitor
ASTERISK_SSH_MONITOR_PASSWORD=monitor
ASTERISK_SSH_ADMIN_USERNAME=your-admin-user
ASTERISK_SSH_ADMIN_PASSWORD=your-admin-password
```

Use host and port separately. For example, `111.111.0.10:12345` should become:

```env
ASTERISK_SSH_HOST=111.111.0.10
ASTERISK_SSH_PORT=12345
```

The backend currently runs Asterisk CLI commands with `sudo -S`, sending the configured SSH password through stdin. Linux resource commands such as memory, disk, CPU load, and CPU cores do not use sudo.

## Current Features

- Dashboard overview with Asterisk and Linux resource metrics.
- Calls page for active channel/call monitoring.
- Phones page for PJSIP phone registration/contact state.
- Endpoints page as a manual AoR debug lookup, avoiding automatic endpoint fan-out.
- Settings page for switching between `monitor` and `admin` SSH profiles.
- Backend command cache and SSH concurrency limit to reduce PBX load.

## Safety Notes

- Only whitelisted commands are executed.
- Browser clients never send SSH credentials.
- Browser clients cannot send arbitrary shell commands.
- Failed SSH/private-key setup returns safe API responses instead of exposing local paths or raw secrets.
- The Endpoints page no longer loads every endpoint automatically; it searches one AoR at a time.

## Future Goals

- Add a deployment guide for Windows/Linux services.
- Add role-based dashboard access.
- Add better stale-data indicators when the PBX is slow.
- Consider AMI or a PBX-side monitoring script if SSH CLI becomes too expensive.
- Add production logging/alerting around command timeouts.

See `backend/README.md` and `frontend/README.md` for app-specific instructions.
