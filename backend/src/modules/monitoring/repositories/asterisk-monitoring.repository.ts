import { Injectable } from '@nestjs/common';
import { AsteriskCommandKey } from '../../../integrations/asterisk/asterisk-command.enum';
import { AsteriskService } from '../../../integrations/asterisk/asterisk.service';
import {
  AsteriskAorContactDto,
  AsteriskContactDto,
  AsteriskEndpointDto,
} from '../../../integrations/asterisk/dto/asterisk-health.dto';
import {
  parseCoreShowChannelItems,
  parseCoreShowChannels,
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
    const [endpointsResult, contactsResult] = await Promise.all([
      this.asteriskService.execute(AsteriskCommandKey.PjsipShowEndpoints),
      this.asteriskService.execute(AsteriskCommandKey.PjsipShowContacts),
    ]);
    const endpoints = parsePjsipShowEndpoints(endpointsResult.stdout);
    const contacts = parsePjsipShowContacts(contactsResult.stdout);

    return {
      endpoints,
      aorContactsByEndpointId: this.getContactDetailsByEndpointId(endpoints, contacts),
      sourceAvailable: endpointsResult.success || contactsResult.success,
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

  private getContactDetailsByEndpointId(
    endpoints: AsteriskEndpointDto[],
    contacts: AsteriskContactDto[],
  ): Record<string, AsteriskAorContactDto[]> {
    const endpointIds = new Set(endpoints.map((endpoint) => endpoint.id));
    const detailsByEndpointId: Record<string, AsteriskAorContactDto[]> = {};

    for (const contact of contacts) {
      if (!endpointIds.has(contact.endpointId)) {
        continue;
      }

      detailsByEndpointId[contact.endpointId] ??= [];
      detailsByEndpointId[contact.endpointId].push({
        aorId: contact.endpointId,
        contactUri: contact.uri,
        ipAddress: contact.ip,
        qualifyStatus: contact.status,
        rttMs: contact.latencyMs,
      });
    }

    return detailsByEndpointId;
  }
}
