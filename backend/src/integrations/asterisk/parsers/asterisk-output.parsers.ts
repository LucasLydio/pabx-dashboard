import {
  ActiveChannelSummaryDto,
  AsteriskAorContactDto,
  AsteriskChannelDto,
  AsteriskContactDto,
  AsteriskEndpointDto,
  SystemResourceSummaryDto,
  UptimeSummaryDto,
} from '../dto/asterisk-health.dto';

const percentage = (used: number, total: number): number | null => {
  if (!Number.isFinite(used) || !Number.isFinite(total) || total <= 0) {
    return null;
  }

  return Math.round((used / total) * 100);
};

export const parseCoreShowChannels = (output: string): ActiveChannelSummaryDto => {
  const activeChannels = Number(output.match(/(\d+)\s+active channels?/i)?.[1] ?? 0);
  const activeCalls = Number(output.match(/(\d+)\s+active calls?/i)?.[1] ?? 0);
  const callsProcessed = Number(output.match(/(\d+)\s+calls processed/i)?.[1] ?? 0);

  return {
    activeCalls,
    activeChannels,
    callsProcessed,
  };
};

export const parseCoreShowChannelItems = (output: string): AsteriskChannelDto[] => {
  return output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .filter((line) => !line.toLowerCase().startsWith('channel '))
    .filter((line) => !/\d+\s+active channels?/i.test(line))
    .filter((line) => !/\d+\s+active calls?/i.test(line))
    .filter((line) => !/\d+\s+calls processed/i.test(line))
    .map(parseCoreShowChannelLine)
    .filter((channel): channel is AsteriskChannelDto => channel !== null);
};

const parseCoreShowChannelLine = (line: string): AsteriskChannelDto | null => {
  const match = line.match(/^(\S+)\s+(\S+)\s+(\S+)\s+(.+)$/);

  if (!match) {
    return null;
  }

  const channel = match[1];
  const applicationParts = parseApplication(match[4]);

  return {
    channel,
    location: match[2],
    state: match[3],
    application: applicationParts.application,
    applicationData: applicationParts.applicationData,
    driver: channel.match(/^([^/]+)\//)?.[1] ?? null,
    endpoint: channel.match(/^[^/]+\/([^-]+)/)?.[1] ?? null,
  };
};

const parseApplication = (
  value: string,
): Pick<AsteriskChannelDto, 'application' | 'applicationData'> => {
  const match = value.match(/^([^(]+)(?:\((.*)\))?$/);

  if (!match) {
    return {
      application: value || null,
      applicationData: null,
    };
  }

  return {
    application: match[1].trim() || null,
    applicationData: match[2]?.trim() || null,
  };
};

export const parseCoreShowUptime = (output: string): UptimeSummaryDto => {
  return {
    systemUptime: output.match(/System uptime:\s*(.+)/i)?.[1]?.trim() ?? null,
    lastReload: output.match(/Last reload:\s*(.+)/i)?.[1]?.trim() ?? null,
  };
};

export const parsePjsipShowEndpoints = (output: string): AsteriskEndpointDto[] => {
  return output
    .split(/\r?\n/)
    .map((line) =>
      line.match(/^\s*Endpoint:\s+([^\s/]+)(?:\/\S*)?\s+(.+?)\s{2,}(\d+)(?:\s+of\s+\S+)?\s*$/i),
    )
    .filter((match): match is RegExpMatchArray => match !== null)
    .map((match) => ({
      id: match[1],
      status: match[2].trim(),
      channelCount: Number(match[3]),
      isNumericExtension: /^\d+$/.test(match[1]),
    }));
};

export const parsePjsipShowContacts = (output: string): AsteriskContactDto[] => {
  return output
    .split(/\r?\n/)
    .map((line) =>
      line.match(/^\s*Contact:\s+([^\s/]+)\/([^\s]+)\s+(?:[0-9a-f]{6,}\s+)?([A-Za-z]+)(?:\s+([\d.]+))?/i),
    )
    .filter((match): match is RegExpMatchArray => match !== null)
    .map((match) => {
      const uri = match[2];
      const host = uri.match(/@([^;:>\s]+)/)?.[1] ?? null;
      const latency = match[4] === undefined ? null : Number(match[4]);

      return {
        endpointId: match[1],
        uri,
        ip: host,
        status: match[3],
        latencyMs: Number.isFinite(latency) ? latency : null,
      };
    });
};

export const parsePjsipShowAorContacts = (
  aorId: string,
  output: string,
): AsteriskAorContactDto[] => {
  return output
    .split(/\r?\n/)
    .map((line) =>
      line.match(/^\s*Contact:\s+([^\s/]+)\/([^\s]+)\s+(?:[0-9a-f]{6,}\s+)?([A-Za-z]+)(?:\s+([\d.]+|nan))?/i),
    )
    .filter((match): match is RegExpMatchArray => match !== null)
    .map((match) => {
      const contactUri = match[2];
      const rttValue = match[4] === undefined || match[4].toLowerCase() === 'nan' ? null : Number(match[4]);

      return {
        aorId: match[1] || aorId,
        contactUri,
        ipAddress: contactUri.match(/@([^;:>\s]+)/)?.[1] ?? null,
        qualifyStatus: match[3],
        rttMs: rttValue !== null && Number.isFinite(rttValue) ? rttValue : null,
      };
    });
};

export const parseSystemResources = (
  loadAverageOutput: string,
  cpuCoreOutput: string,
  memoryOutput: string,
  diskOutput: string,
): SystemResourceSummaryDto => {
  const loadAverage1m = Number(loadAverageOutput.trim().split(/\s+/)[0]);
  const cpuCores = Number(cpuCoreOutput.trim());
  const memoryLine = memoryOutput
    .split(/\r?\n/)
    .find((line) => line.toLowerCase().startsWith('mem:'));
  const memoryColumns = memoryLine?.trim().split(/\s+/) ?? [];
  const totalMemoryMb = Number(memoryColumns[1]);
  const usedMemoryMb = Number(memoryColumns[2]);
  const diskLine = diskOutput
    .split(/\r?\n/)
    .find((line) => line.trim().endsWith(' /'));
  const diskUsagePercent = Number(diskLine?.match(/\s(\d+)%\s+\//)?.[1]);

  return {
    loadAverage1m: Number.isFinite(loadAverage1m) ? loadAverage1m : null,
    cpuUsagePercent:
      Number.isFinite(loadAverage1m) && Number.isFinite(cpuCores) && cpuCores > 0
        ? Math.min(Math.round((loadAverage1m / cpuCores) * 100), 100)
        : null,
    memoryUsagePercent: percentage(usedMemoryMb, totalMemoryMb),
    diskUsagePercent: Number.isFinite(diskUsagePercent) ? diskUsagePercent : null,
  };
};
