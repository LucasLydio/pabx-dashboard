import { describe, it } from 'node:test';
import * as assert from 'node:assert/strict';
import {
  parseCoreShowChannels,
  parseCoreShowChannelItems,
  parseCoreShowUptime,
  parsePjsipShowContacts,
  parsePjsipShowAorContacts,
  parsePjsipShowEndpoints,
  parseSystemResources,
} from './asterisk-output.parsers';

describe('Asterisk output parsers', () => {
  it('parses core channel summary output', () => {
    const result = parseCoreShowChannels(`
Channel              Location             State   Application(Data)
PJSIP/100-00000001   s@default:1          Up      AppDial((Outgoing Line))
2 active channels
1 active call
42 calls processed
`);

    assert.deepEqual(result, {
      activeCalls: 1,
      activeChannels: 2,
      callsProcessed: 42,
    });
  });

  it('parses active channel rows from core show channels output', () => {
    const result = parseCoreShowChannelItems(`
Channel              Location             State   Application(Data)
PJSIP/100-00000001   200@from-internal:1  Up      Dial(PJSIP/200,30)
SIP/6001-00000001    (None)               Up      Playback(demo-congrats)
2 active channels
1 active call
42 calls processed
`);

    assert.deepEqual(result, [
      {
        channel: 'PJSIP/100-00000001',
        location: '200@from-internal:1',
        state: 'Up',
        application: 'Dial',
        applicationData: 'PJSIP/200,30',
        driver: 'PJSIP',
        endpoint: '100',
      },
      {
        channel: 'SIP/6001-00000001',
        location: '(None)',
        state: 'Up',
        application: 'Playback',
        applicationData: 'demo-congrats',
        driver: 'SIP',
        endpoint: '6001',
      },
    ]);
  });

  it('parses core uptime output', () => {
    const result = parseCoreShowUptime(`
System uptime: 3 days, 4 hours, 12 minutes, 9 seconds
Last reload: 1 day, 2 hours, 3 minutes, 4 seconds
`);

    assert.deepEqual(result, {
      systemUptime: '3 days, 4 hours, 12 minutes, 9 seconds',
      lastReload: '1 day, 2 hours, 3 minutes, 4 seconds',
    });
  });

  it('parses numeric PJSIP endpoints and trunk-like endpoints', () => {
    const result = parsePjsipShowEndpoints(`
 Endpoint:  100/100                                              Not in use    0 of inf
 Endpoint:  101/101                                              Unavailable   0 of inf
 Endpoint:  trunk-provider                                       Not in use    0 of inf
`);

    assert.deepEqual(result, [
      {
        id: '100',
        status: 'Not in use',
        channelCount: 0,
        isNumericExtension: true,
      },
      {
        id: '101',
        status: 'Unavailable',
        channelCount: 0,
        isNumericExtension: true,
      },
      {
        id: 'trunk-provider',
        status: 'Not in use',
        channelCount: 0,
        isNumericExtension: false,
      },
    ]);
  });

  it('parses PJSIP contacts without returning raw contact lines', () => {
    const result = parsePjsipShowContacts(`
  Contact:  100/sip:100@192.168.0.20:5060;ob                   Avail        14.123
  Contact:  101/sip:101@192.168.0.21:5060                      aa2d3488a Unavail
`);

    assert.deepEqual(result, [
      {
        endpointId: '100',
        uri: 'sip:100@192.168.0.20:5060;ob',
        ip: '192.168.0.20',
        status: 'Avail',
        latencyMs: 14.123,
      },
      {
        endpointId: '101',
        uri: 'sip:101@192.168.0.21:5060',
        ip: '192.168.0.21',
        status: 'Unavail',
        latencyMs: null,
      },
    ]);
  });

  it('parses AoR contact details with IP address, qualify status, and RTT', () => {
    const result = parsePjsipShowAorContacts(
      '1100',
      `
Aor: 1100 1
  Contact: 1100/sip:1100@192.168.15.50:5060;ob aa2d3488a Avail        22.450
`,
    );

    assert.deepEqual(result, [
      {
        aorId: '1100',
        contactUri: 'sip:1100@192.168.15.50:5060;ob',
        ipAddress: '192.168.15.50',
        qualifyStatus: 'Avail',
        rttMs: 22.45,
      },
    ]);
  });

  it('parses AoR contact details from Asterisk hash-column output', () => {
    const result = parsePjsipShowAorContacts(
      '7030',
      `
    Aor:  <Aor..............................................>  <MaxContact>
    Contact:  <Aor/ContactUri............................> <Hash....> <Status> <RTT(ms)..>
      Aor:  7030                                                  5
    Contact:  7030/sip:7030@11.111.11.11:1234              aa2d3488a Avail         5.383
`,
    );

    assert.deepEqual(result, [
      {
        aorId: '7030',
        contactUri: 'sip:7030@11.111.11.11:1234',
        ipAddress: '11.111.11.11',
        qualifyStatus: 'Avail',
        rttMs: 5.383,
      },
    ]);
  });

  it('parses AoR contacts with unknown RTT as null', () => {
    const result = parsePjsipShowAorContacts(
      '201',
      `
Aor: 201 1
  Contact: 201/sip:201@10.24.18.87:5060;ob Unknown nan
`,
    );

    assert.deepEqual(result, [
      {
        aorId: '201',
        contactUri: 'sip:201@10.24.18.87:5060;ob',
        ipAddress: '10.24.18.87',
        qualifyStatus: 'Unknown',
        rttMs: null,
      },
    ]);
  });

  it('parses Linux system resource command output', () => {
    const result = parseSystemResources(
      '0.50 0.40 0.30 1/200 9999',
      '2',
      `
               total        used        free      shared  buff/cache   available
Mem:            7982        3991        1200          10        2791        3500
Swap:           2048           0        2048
`,
      `
Filesystem     1024-blocks    Used Available Capacity Mounted on
/dev/sda1        100000000 70000000  30000000      70% /
`,
    );

    assert.deepEqual(result, {
      loadAverage1m: 0.5,
      cpuUsagePercent: 25,
      memoryUsagePercent: 50,
      diskUsagePercent: 70,
    });
  });
});
