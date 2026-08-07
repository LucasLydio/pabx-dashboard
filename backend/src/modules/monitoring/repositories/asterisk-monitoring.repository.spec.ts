import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import { AsteriskCommandKey } from '../../../integrations/asterisk/asterisk-command.enum';
import { AsteriskService } from '../../../integrations/asterisk/asterisk.service';
import { AsteriskMonitoringRepository } from './asterisk-monitoring.repository';

describe('AsteriskMonitoringRepository', () => {
  it('builds endpoint contact details from one contacts command without AoR fan-out', async () => {
    const executed: AsteriskCommandKey[] = [];
    const repository = new AsteriskMonitoringRepository({
      execute: async (commandKey: AsteriskCommandKey) => {
        executed.push(commandKey);

        if (commandKey === AsteriskCommandKey.PjsipShowEndpoints) {
          return {
            commandKey,
            durationMs: 1,
            stderr: '',
            stdout: `
 Endpoint:  100/100                                              Not in use    0 of inf
 Endpoint:  101/101                                              Unavailable   0 of inf
`,
            success: true,
          };
        }

        return {
          commandKey,
          durationMs: 1,
          stderr: '',
          stdout: `
  Contact:  100/sip:100@192.168.0.20:5060;ob                   Avail        14.123
  Contact:  101/sip:101@192.168.0.21:5060                      Unavail
`,
          success: true,
        };
      },
      executePjsipShowAor: async () => {
        throw new Error('Endpoint list should not call pjsip show aor.');
      },
    } as unknown as AsteriskService);

    const snapshot = await repository.getEndpointSnapshot();

    assert.deepEqual(executed.sort(), [
      AsteriskCommandKey.PjsipShowContacts,
      AsteriskCommandKey.PjsipShowEndpoints,
    ]);
    assert.equal(snapshot.aorContactsByEndpointId['100'][0].ipAddress, '192.168.0.20');
    assert.equal(snapshot.aorContactsByEndpointId['100'][0].rttMs, 14.123);
    assert.equal(snapshot.aorContactsByEndpointId['101'][0].qualifyStatus, 'Unavail');
  });
});
