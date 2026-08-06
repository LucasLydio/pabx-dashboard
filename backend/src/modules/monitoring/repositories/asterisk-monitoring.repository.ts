import { Injectable } from '@nestjs/common';
import { AsteriskCommandKey } from '../../../integrations/asterisk/asterisk-command.enum';
import { AsteriskService } from '../../../integrations/asterisk/asterisk.service';
import {
  parseCoreShowChannelItems,
  parseCoreShowChannels,
  parsePjsipShowAorContacts,
  parsePjsipShowContacts,
  parsePjsipShowEndpoints,
} from '../../../integrations/asterisk/parsers/asterisk-output.parsers';
import {
  ChannelMonitoringSnapshot,
  EndpointMonitoringSnapshot,
  MonitoringRepository,
  PjsipPhoneSnapshot,
} from '../interfaces/monitoring.repository.interface';

@Injectable()
export class AsteriskMonitoringRepository implements MonitoringRepository {
  constructor(private readonly asteriskService: AsteriskService) {}

  async getChannelSnapshot(): Promise<ChannelMonitoringSnapshot> {
    const result = await this.asteriskService.execute(AsteriskCommandKey.CoreShowChannels);

    return {
      channels: parseCoreShowChannelItems(result.stdout),
      summary: parseCoreShowChannels(result.stdout),
      sourceAvailable: result.success,
    };
  }

  async getEndpointSnapshot(): Promise<EndpointMonitoringSnapshot> {
    const result = await this.asteriskService.execute(AsteriskCommandKey.PjsipShowEndpoints);
    const endpoints = parsePjsipShowEndpoints(result.stdout);
    const aorContactsByEndpointId = await this.getAorContactsByEndpointId(endpoints.map((endpoint) => endpoint.id));

    return {
      endpoints,
      aorContactsByEndpointId,
      sourceAvailable: result.success,
    };
  }

  async getPjsipPhoneSnapshot(): Promise<PjsipPhoneSnapshot> {
    const [endpointsResult, contactsResult] = await Promise.all([
      this.asteriskService.execute(AsteriskCommandKey.PjsipShowEndpoints),
      this.asteriskService.execute(AsteriskCommandKey.PjsipShowContacts),
    ]);

    return {
      endpoints: parsePjsipShowEndpoints(endpointsResult.stdout),
      contacts: parsePjsipShowContacts(contactsResult.stdout),
      sourceAvailable: endpointsResult.success || contactsResult.success,
    };
  }

  private async getAorContactsByEndpointId(endpointIds: string[]): Promise<Record<string, ReturnType<typeof parsePjsipShowAorContacts>>> {
    const entries = await Promise.all(
      endpointIds.map(async (endpointId) => {
        const result = await this.asteriskService.executePjsipShowAor(endpointId);
        return [endpointId, result.success ? parsePjsipShowAorContacts(endpointId, result.stdout) : []] as const;
      }),
    );

    return Object.fromEntries(entries);
  }
}
