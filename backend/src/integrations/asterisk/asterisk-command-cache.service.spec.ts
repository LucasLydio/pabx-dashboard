import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import { AsteriskCommandKey } from './asterisk-command.enum';
import { AsteriskCommandCacheService } from './asterisk-command-cache.service';
import { AsteriskCommandResult } from './interfaces/asterisk-command-result.interface';

const result = (stdout: string, success = true): AsteriskCommandResult => ({
  commandKey: AsteriskCommandKey.CoreShowUptime,
  durationMs: 1,
  stderr: '',
  stdout,
  success,
});

describe('AsteriskCommandCacheService', () => {
  it('returns cached successful command results inside the ttl', async () => {
    const cache = new AsteriskCommandCacheService();
    let calls = 0;

    const first = await cache.getOrRun('admin:uptime', 10_000, 2, async () => {
      calls += 1;
      return result('first');
    });
    const second = await cache.getOrRun('admin:uptime', 10_000, 2, async () => {
      calls += 1;
      return result('second');
    });

    assert.equal(first.stdout, 'first');
    assert.equal(second.stdout, 'first');
    assert.equal(calls, 1);
  });

  it('shares an in-flight command without caching failures', async () => {
    const cache = new AsteriskCommandCacheService();
    let calls = 0;
    let release = (): void => undefined;

    const first = cache.getOrRun('admin:endpoints', 10_000, 2, async () => {
      calls += 1;
      await new Promise<void>((resolve) => {
        release = resolve;
      });
      return result('timeout', false);
    });
    const second = cache.getOrRun('admin:endpoints', 10_000, 2, async () => result('ignored'));

    await Promise.resolve();
    release();

    assert.equal((await first).success, false);
    assert.equal((await second).success, false);

    const third = await cache.getOrRun('admin:endpoints', 10_000, 2, async () => {
      calls += 1;
      return result('recovered');
    });

    assert.equal(third.stdout, 'recovered');
    assert.equal(calls, 2);
  });

  it('limits concurrent command runners', async () => {
    const cache = new AsteriskCommandCacheService();
    let active = 0;
    let maxActive = 0;

    await Promise.all(
      ['one', 'two', 'three'].map((key) =>
        cache.getOrRun(key, 0, 1, async () => {
          active += 1;
          maxActive = Math.max(maxActive, active);
          await new Promise((resolve) => setTimeout(resolve, 1));
          active -= 1;
          return result(key);
        }),
      ),
    );

    assert.equal(maxActive, 1);
  });
});
