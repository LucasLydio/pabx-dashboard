import { Injectable } from '@nestjs/common';
import { AsteriskCommandResult } from './interfaces/asterisk-command-result.interface';

interface CachedCommand {
  expiresAt: number;
  result: AsteriskCommandResult;
}

@Injectable()
export class AsteriskCommandCacheService {
  private readonly cache = new Map<string, CachedCommand>();
  private readonly inFlight = new Map<string, Promise<AsteriskCommandResult>>();

  async getOrRun(
    key: string,
    ttlMs: number,
    runner: () => Promise<AsteriskCommandResult>,
  ): Promise<AsteriskCommandResult> {
    const cached = this.getFresh(key);

    if (cached) {
      return cached;
    }

    const active = this.inFlight.get(key);

    if (active) {
      return active;
    }

    const next = runner()
      .then((result) => {
        if (result.success && ttlMs > 0) {
          this.cache.set(key, {
            expiresAt: Date.now() + ttlMs,
            result,
          });
        }

        return result;
      })
      .finally(() => {
        this.inFlight.delete(key);
      });

    this.inFlight.set(key, next);
    return next;
  }

  clear(): void {
    this.cache.clear();
    this.inFlight.clear();
  }

  private getFresh(key: string): AsteriskCommandResult | null {
    const cached = this.cache.get(key);

    if (!cached) {
      return null;
    }

    if (cached.expiresAt <= Date.now()) {
      this.cache.delete(key);
      return null;
    }

    return cached.result;
  }
}
