import { accessSync, constants, readFileSync } from 'node:fs';
import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client, ConnectConfig } from 'ssh2';
import { OperationalLogger } from '../../common/logging/operational-logger.service';
import {
  ASTERISK_COMMANDS,
  AsteriskCommandKey,
  StaticAsteriskCommandKey,
} from './asterisk-command.enum';
import { AsteriskCommandCacheService } from './asterisk-command-cache.service';
import { AsteriskConnectionStatusDto } from './dto/asterisk-connection-status.dto';
import {
  AsteriskSshAuthMethod,
  AsteriskSshProfile,
} from './dto/asterisk-connection-status.dto';
import { AsteriskCommandResult } from './interfaces/asterisk-command-result.interface';

interface ResolvedSshCredentials {
  authMethod: AsteriskSshAuthMethod;
  password: string | undefined;
  privateKeyPath: string | undefined;
  profileConfigured: boolean;
  username: string | undefined;
}

@Injectable()
export class AsteriskService {
  private readonly availableProfiles: AsteriskSshProfile[] = ['monitor', 'admin'];
  private activeProfile: AsteriskSshProfile;

  constructor(
    private readonly configService: ConfigService,
    private readonly operationalLogger: OperationalLogger,
    private readonly commandCache: AsteriskCommandCacheService,
  ) {
    this.activeProfile = this.normalizeProfile(
      this.configService.get<string>('asterisk.sshProfile'),
    );
  }

  async execute(commandKey: StaticAsteriskCommandKey): Promise<AsteriskCommandResult> {
    return this.executeWhitelisted(commandKey, ASTERISK_COMMANDS[commandKey]);
  }

  async executePjsipShowAor(aorId: string): Promise<AsteriskCommandResult> {
    if (!this.isSafeAorId(aorId)) {
      const startedAt = Date.now();
      return this.safeFailureResult(
        AsteriskCommandKey.PjsipShowAor,
        'PBX AoR identifier is not valid for monitoring.',
        startedAt,
      );
    }

    return this.executeWhitelisted(
      AsteriskCommandKey.PjsipShowAor,
      `sudo -S -p "" asterisk -rx "pjsip show aor ${aorId}"`,
    );
  }

  setActiveProfile(profile: AsteriskSshProfile): AsteriskConnectionStatusDto {
    this.activeProfile = profile;
    return this.getConnectionStatus();
  }

  getConnectionStatus(): AsteriskConnectionStatusDto {
    const sshEnabled = this.configService.get<boolean>('asterisk.sshEnabled') ?? false;
    const hostConfigured = Boolean(this.configService.get<string>('asterisk.sshHost'));
    const credentials = this.resolveCredentials();
    const usernameConfigured = Boolean(credentials.username);
    const passwordConfigured = Boolean(credentials.password);
    const privateKeyConfigured = Boolean(credentials.privateKeyPath);
    const privateKeyReadable = this.privateKeyReadiness(credentials.privateKeyPath);
    const authenticationConfigured =
      credentials.authMethod === 'password' ||
      (credentials.authMethod === 'private_key' && privateKeyReadable === 'readable');
    const ready = sshEnabled && hostConfigured && usernameConfigured && authenticationConfigured;

    return {
      activeProfile: this.activeProfile,
      availableProfiles: this.availableProfiles,
      authMethod: credentials.authMethod,
      sshEnabled,
      hostConfigured,
      usernameConfigured,
      passwordConfigured,
      profileConfigured: credentials.profileConfigured,
      privateKeyConfigured,
      privateKeyReadable,
      authenticationConfigured,
      status: ready ? 'ready' : 'not_configured',
      message: ready
        ? 'PBX SSH monitoring is ready.'
        : 'PBX SSH monitoring is not configured yet.',
    };
  }

  private async executeWhitelisted(
    commandKey: AsteriskCommandKey,
    command: string,
  ): Promise<AsteriskCommandResult> {
    const startedAt = Date.now();
    const readinessMessage = this.getReadinessMessage();

    if (readinessMessage) {
      return this.safeFailureResult(commandKey, readinessMessage, startedAt);
    }

    try {
      const result = await this.commandCache.getOrRun(
        this.cacheKey(commandKey, command),
        this.configService.get<number>('asterisk.commandCacheTtlMs') ?? 10_000,
        () => this.executeWithRetry(commandKey, command),
      );
      this.operationalLogger.logCommand({
        commandKey,
        durationMs: Date.now() - startedAt,
        stderr: result.stderr,
        success: result.success,
        timestamp: new Date().toISOString(),
      });

      return result;
    } catch (error) {
      const durationMs = Date.now() - startedAt;
      this.operationalLogger.logCommand({
        commandKey,
        durationMs,
        stderr: this.sanitizeError(error),
        success: false,
        timestamp: new Date().toISOString(),
      });

      return {
        commandKey,
        durationMs,
        stdout: '',
        stderr: 'PBX connection failed. Check SSH connectivity and credentials.',
        success: false,
      };
    }
  }

  private async executeWithRetry(
    commandKey: AsteriskCommandKey,
    command: string,
  ): Promise<AsteriskCommandResult> {
    try {
      return await this.executeOnce(commandKey, command);
    } catch {
      return this.executeOnce(commandKey, command);
    }
  }

  private executeOnce(commandKey: AsteriskCommandKey, command: string): Promise<AsteriskCommandResult> {
    const startedAt = Date.now();
    const sudoPassword = this.resolveSudoPassword(command);

    return new Promise((resolve, reject) => {
      const client = new Client();
      const commandTimeoutMs = this.configService.get<number>('asterisk.commandTimeoutMs') ?? 8_000;
      let stdout = '';
      let stderr = '';
      const timeout = setTimeout(() => {
        client.end();
        reject(new Error('SSH command timed out.'));
      }, commandTimeoutMs);

      client
        .on('ready', () => {
          client.exec(command, (execError, stream) => {
            if (execError) {
              clearTimeout(timeout);
              client.end();
              reject(execError);
              return;
            }

            stream
              .on('close', (code: number) => {
                clearTimeout(timeout);
                client.end();

                resolve({
                  commandKey,
                  durationMs: Date.now() - startedAt,
                  stdout,
                  stderr,
                  success: code === 0,
                });
              })
              .on('data', (chunk: Buffer) => {
                stdout += chunk.toString('utf8');
              })
              .stderr.on('data', (chunk: Buffer) => {
                stderr += chunk.toString('utf8');
              });

            if (sudoPassword !== null) {
              stream.end(`${sudoPassword}\n`);
            }
          });
        })
        .on('error', (error) => {
          clearTimeout(timeout);
          reject(error);
        })
        .connect(this.buildSshConfig());
    });
  }

  private resolveSudoPassword(command: string): string | null {
    if (!command.startsWith('sudo -S ')) {
      return null;
    }

    const credentials = this.resolveCredentials();
    return credentials.authMethod === 'password' ? (credentials.password ?? '') : '';
  }

  private buildSshConfig(): ConnectConfig {
    const host = this.configService.get<string>('asterisk.sshHost');
    const credentials = this.resolveCredentials();

    if (!host || !credentials.username || credentials.authMethod === 'not_configured') {
      throw new ServiceUnavailableException('Asterisk SSH configuration is incomplete.');
    }

    return {
      host,
      port: this.configService.get<number>('asterisk.sshPort') ?? 22,
      username: credentials.username,
      password: credentials.authMethod === 'password' ? credentials.password : undefined,
      privateKey:
        credentials.authMethod === 'private_key' && credentials.privateKeyPath
          ? readFileSync(credentials.privateKeyPath)
          : undefined,
      readyTimeout: this.configService.get<number>('asterisk.connectTimeoutMs') ?? 8_000,
    };
  }

  private getReadinessMessage(): string | null {
    if (!this.configService.get<boolean>('asterisk.sshEnabled')) {
      return 'PBX connection is not configured yet.';
    }

    const host = this.configService.get<string>('asterisk.sshHost');
    const credentials = this.resolveCredentials();

    if (!host || !credentials.username) {
      return 'PBX SSH host or username is not configured yet.';
    }

    if (credentials.authMethod === 'not_configured') {
      return 'PBX SSH authentication is not configured yet.';
    }

    if (
      credentials.authMethod === 'private_key' &&
      credentials.privateKeyPath &&
      !this.canReadFile(credentials.privateKeyPath)
    ) {
      return 'PBX SSH private key is not available yet.';
    }

    return null;
  }

  private cacheKey(commandKey: AsteriskCommandKey, command: string): string {
    return `${this.activeProfile}:${commandKey}:${command}`;
  }

  private canReadFile(path: string): boolean {
    try {
      accessSync(path, constants.R_OK);
      return true;
    } catch {
      return false;
    }
  }

  private privateKeyReadiness(path: string | undefined): AsteriskConnectionStatusDto['privateKeyReadable'] {
    if (!path) {
      return 'not_used';
    }

    return this.canReadFile(path) ? 'readable' : 'not_readable';
  }

  private resolveCredentials(): ResolvedSshCredentials {
    const profileUsername = this.configService.get<string>(
      `asterisk.sshProfiles.${this.activeProfile}.username`,
    );
    const profilePassword = this.configService.get<string>(
      `asterisk.sshProfiles.${this.activeProfile}.password`,
    );
    const legacyUsername = this.configService.get<string>('asterisk.sshUsername');
    const legacyPassword = this.configService.get<string>('asterisk.sshPassword');
    const legacyPrivateKeyPath = this.configService.get<string>('asterisk.sshPrivateKeyPath');
    const username = profileUsername || legacyUsername;
    const password = profilePassword || legacyPassword;
    const privateKeyPath = password ? undefined : legacyPrivateKeyPath;

    return {
      username,
      password,
      privateKeyPath,
      profileConfigured: Boolean(username && this.authMethod(password, privateKeyPath) !== 'not_configured'),
      authMethod: this.authMethod(password, privateKeyPath),
    };
  }

  private authMethod(
    password: string | undefined,
    privateKeyPath: string | undefined,
  ): AsteriskSshAuthMethod {
    if (password) {
      return 'password';
    }

    if (privateKeyPath) {
      return 'private_key';
    }

    return 'not_configured';
  }

  private normalizeProfile(value: string | undefined): AsteriskSshProfile {
    return value === 'admin' ? 'admin' : 'monitor';
  }

  private isSafeAorId(aorId: string): boolean {
    return /^[A-Za-z0-9_.@-]{1,128}$/.test(aorId);
  }

  private safeFailureResult(
    commandKey: AsteriskCommandKey,
    message: string,
    startedAt: number,
  ): AsteriskCommandResult {
    const durationMs = Date.now() - startedAt;

    this.operationalLogger.logCommand({
      commandKey,
      durationMs,
      stderr: message,
      success: false,
      timestamp: new Date().toISOString(),
    });

    return {
      commandKey,
      durationMs,
      stdout: '',
      stderr: message,
      success: false,
    };
  }

  private sanitizeError(error: unknown): string {
    if (error instanceof ServiceUnavailableException) {
      return 'PBX SSH configuration is incomplete.';
    }

    if (error instanceof Error) {
      const message = error.message.toLowerCase();

      if (message.includes('private key') || message.includes('enoent') || message.includes('open ')) {
        return 'PBX SSH private key could not be read.';
      }

      if (message.includes('timed out')) {
        return 'PBX SSH command timed out.';
      }

      if (message.includes('authentication')) {
        return 'PBX SSH authentication failed.';
      }
    }

    return 'PBX SSH command failed.';
  }
}
