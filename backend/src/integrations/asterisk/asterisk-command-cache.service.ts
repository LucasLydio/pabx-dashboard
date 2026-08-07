import { Injectable } from '@nestjs/common';
import { AsteriskCommandResult } from './interfaces/asterisk-command-result.interface';

interface CachedCommand {
  expiresAt: number;
  result: AsteriskCommandResult;
}

type QueueRelease = () => void;

@Injectable()
export class AsteriskCommandCacheService {
  private activeRunners = 0;
  private readonly cache = new Map<string, CachedCommand>();
  private readonly inFlight = new Map<string, Promise<AsteriskCommandResult>>();
  private readonly queue: QueueRelease[] = [];

  async getOrRun(
    key: string,
    ttlMs: number,
    maxConcurrency: number,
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

    const next = this.runLimited(maxConcurrency, runner)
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

  private async runLimited(
    maxConcurrency: number,
    runner: () => Promise<AsteriskCommandResult>,
  ): Promise<AsteriskCommandResult> {
    await this.acquire(Math.max(maxConcurrency, 1));

    try {
      return await runner();
    } finally {
      this.activeRunners -= 1;
      this.queue.shift()?.();
    }
  }

  private async acquire(maxConcurrency: number): Promise<void> {
    if (this.activeRunners < maxConcurrency) {
      this.activeRunners += 1;
      return;
    }

    await new Promise<void>((resolve) => {
      this.queue.push(resolve);
    });
    this.activeRunners += 1;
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
