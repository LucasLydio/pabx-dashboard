import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import { ConfigService } from '@nestjs/config';
import { OperationalLogger } from '../../common/logging/operational-logger.service';
import { ASTERISK_COMMANDS, AsteriskCommandKey } from './asterisk-command.enum';
import { AsteriskCommandCacheService } from './asterisk-command-cache.service';
import { AsteriskService } from './asterisk.service';

describe('AsteriskService', () => {
  it('runs Asterisk CLI monitoring commands with sudo', () => {
    assert.equal(
      ASTERISK_COMMANDS[AsteriskCommandKey.PjsipShowEndpoints],
      'sudo -S -p "" asterisk -rx "pjsip show endpoints"',
    );
    assert.equal(ASTERISK_COMMANDS[AsteriskCommandKey.LinuxMemory], 'free -m');
  });

  it('resolves the configured password only for sudo stdin commands', () => {
    const service = new AsteriskService(
      new ConfigService({
        asterisk: {
          sshEnabled: true,
          sshHost: '10.0.0.10',
          sshProfile: 'admin',
          sshProfiles: {
            admin: {
              username: 'admin_user_secret',
              password: 'admin_password_secret',
            },
          },
        },
      }),
      { logCommand: () => undefined } as unknown as OperationalLogger,
      new AsteriskCommandCacheService(),
    );

    assert.equal(
      (service as unknown as { resolveSudoPassword: (command: string) => string | null }).resolveSudoPassword(
        ASTERISK_COMMANDS[AsteriskCommandKey.CoreShowChannels],
      ),
      'admin_password_secret',
    );
    assert.equal(
      (service as unknown as { resolveSudoPassword: (command: string) => string | null }).resolveSudoPassword(
        ASTERISK_COMMANDS[AsteriskCommandKey.LinuxDisk],
      ),
      null,
    );
  });

  it('returns a safe typed response when the configured private key is missing', async () => {
    const logs: unknown[] = [];
    const configService = new ConfigService({
      asterisk: {
        sshEnabled: true,
        sshHost: 'pbx.example.internal',
        sshUsername: 'ssh_user_secret',
        sshPrivateKeyPath: 'C:\\secure\\path\\id_ed25519',
      },
    });
    const logger = {
      logCommand: (entry: unknown) => logs.push(entry),
    } as unknown as OperationalLogger;
    const service = new AsteriskService(configService, logger, new AsteriskCommandCacheService());

    const result = await service.execute(AsteriskCommandKey.CoreShowUptime);

    assert.equal(result.success, false);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'PBX SSH private key is not available yet.');
    assert.equal(JSON.stringify(logs).includes('id_ed25519'), false);
  });

  it('reports connection readiness without exposing configured values', () => {
    const configService = new ConfigService({
      asterisk: {
        sshEnabled: true,
        sshHost: 'pbx.example.internal',
        sshUsername: 'monitoring',
        sshPrivateKeyPath: 'C:\\secure\\path\\id_ed25519',
      },
    });
    const logger = {
      logCommand: () => undefined,
    } as unknown as OperationalLogger;
    const service = new AsteriskService(configService, logger, new AsteriskCommandCacheService());

    const result = service.getConnectionStatus();

    assert.equal(result.sshEnabled, true);
    assert.equal(result.hostConfigured, true);
    assert.equal(result.usernameConfigured, true);
    assert.equal(result.privateKeyConfigured, true);
    assert.equal(result.privateKeyReadable, 'not_readable');
    assert.equal(result.authenticationConfigured, false);
    assert.equal(result.status, 'not_configured');
    assert.equal(JSON.stringify(result).includes('pbx.example.internal'), false);
    assert.equal(JSON.stringify(result).includes('ssh_user_secret'), false);
    assert.equal(JSON.stringify(result).includes('id_ed25519'), false);
  });

  it('reports monitor profile password authentication as ready', () => {
    const service = new AsteriskService(
      new ConfigService({
        asterisk: {
          sshEnabled: true,
          sshHost: '10.0.0.10',
          sshProfile: 'monitor',
          sshProfiles: {
            monitor: {
              username: 'monitor_user_secret',
              password: 'monitor_password_secret',
            },
          },
        },
      }),
      { logCommand: () => undefined } as unknown as OperationalLogger,
      new AsteriskCommandCacheService(),
    );

    const result = service.getConnectionStatus();
    const serialized = JSON.stringify(result);

    assert.equal(result.activeProfile, 'monitor');
    assert.equal(result.authMethod, 'password');
    assert.equal(result.profileConfigured, true);
    assert.equal(result.status, 'ready');
    assert.equal(serialized.includes('10.0.0.10'), false);
    assert.equal(serialized.includes('monitor_user_secret'), false);
    assert.equal(serialized.includes('monitor_password_secret'), false);
  });

  it('switches to admin profile without receiving credentials from the client', () => {
    const service = new AsteriskService(
      new ConfigService({
        asterisk: {
          sshEnabled: true,
          sshHost: '10.0.0.10',
          sshProfile: 'monitor',
          sshProfiles: {
            monitor: {
              username: 'monitor_user_secret',
              password: 'monitor_password_secret',
            },
            admin: {
              username: 'admin_user_secret',
              password: 'admin_password_secret',
            },
          },
        },
      }),
      { logCommand: () => undefined } as unknown as OperationalLogger,
      new AsteriskCommandCacheService(),
    );

    const result = service.setActiveProfile('admin');
    const serialized = JSON.stringify(result);

    assert.equal(result.activeProfile, 'admin');
    assert.equal(result.authMethod, 'password');
    assert.equal(result.profileConfigured, true);
    assert.equal(result.status, 'ready');
    assert.equal(serialized.includes('admin_user_secret'), false);
    assert.equal(serialized.includes('admin_password_secret'), false);
  });

  it('reports a selected profile as not configured when credentials are missing', () => {
    const service = new AsteriskService(
      new ConfigService({
        asterisk: {
          sshEnabled: true,
          sshHost: '10.0.0.10',
          sshProfile: 'admin',
          sshProfiles: {
            monitor: {
              username: 'monitor_user_secret',
              password: 'monitor_password_secret',
            },
          },
        },
      }),
      { logCommand: () => undefined } as unknown as OperationalLogger,
      new AsteriskCommandCacheService(),
    );

    const result = service.getConnectionStatus();

    assert.equal(result.activeProfile, 'admin');
    assert.equal(result.profileConfigured, false);
    assert.equal(result.authMethod, 'not_configured');
    assert.equal(result.status, 'not_configured');
  });
});
