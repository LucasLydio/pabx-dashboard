# PBX Dashboard Frontend

Angular standalone application for the read-only Asterisk monitoring dashboard.

## Run

```bash
npm install
npm start
```

Dashboard pages poll the backend every 10 seconds:

- `GET http://localhost:3000/dashboard`
- `GET http://localhost:3000/monitoring/channels`
- `GET http://localhost:3000/monitoring/connection`
- `GET http://localhost:3000/monitoring/endpoints`
- `GET http://localhost:3000/monitoring/phones`

The Endpoints page shows AoR-derived contact details such as IP address, qualify status, RTT, and RTT quality when the PBX connection is configured.
