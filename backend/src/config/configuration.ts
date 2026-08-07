const toNumber = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const toBoolean = (value: string | undefined, fallback: boolean): boolean => {
  if (value === undefined) {
    return fallback;
  }

  return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase());
};

export default () => ({
  http: {
    port: toNumber(process.env.PORT, 3000),
    corsOrigin: process.env.CORS_ORIGIN,
  },
  polling: {
    intervalMs: toNumber(process.env.POLLING_INTERVAL_MS, 10_000),
  },
  asterisk: {
    sshEnabled: toBoolean(process.env.ASTERISK_SSH_ENABLED, false),
    sshProfile: process.env.ASTERISK_SSH_PROFILE,
    sshHost: process.env.ASTERISK_SSH_HOST,
    sshPort: toNumber(process.env.ASTERISK_SSH_PORT, 22),
    sshUsername: process.env.ASTERISK_SSH_USERNAME,
    sshPassword: process.env.ASTERISK_SSH_PASSWORD,
    sshPrivateKeyPath: process.env.ASTERISK_SSH_PRIVATE_KEY_PATH,
    sshProfiles: {
      monitor: {
        username: process.env.ASTERISK_SSH_MONITOR_USERNAME,
        password: process.env.ASTERISK_SSH_MONITOR_PASSWORD,
      },
      admin: {
        username: process.env.ASTERISK_SSH_ADMIN_USERNAME,
        password: process.env.ASTERISK_SSH_ADMIN_PASSWORD,
      },
    },
    connectTimeoutMs: toNumber(process.env.ASTERISK_SSH_CONNECT_TIMEOUT_MS, 8_000),
    commandTimeoutMs: toNumber(process.env.ASTERISK_SSH_COMMAND_TIMEOUT_MS, 8_000),
    sshMaxConcurrency: toNumber(process.env.ASTERISK_SSH_MAX_CONCURRENCY, 2),
    commandCacheTtlMs: toNumber(process.env.ASTERISK_COMMAND_CACHE_TTL_MS, 10_000),
  },
});
