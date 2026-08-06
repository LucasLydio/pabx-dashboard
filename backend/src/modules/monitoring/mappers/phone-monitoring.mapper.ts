import { Injectable } from '@nestjs/common';
import { AsteriskContactDto, AsteriskEndpointDto } from '../../../integrations/asterisk/dto/asterisk-health.dto';
import {
  PhoneMonitoringEntity,
  PhoneRegistrationState,
} from '../entities/phone-monitoring.entity';
import {
  PhoneMonitoringItemDto,
  PhoneMonitoringSummaryDto,
} from '../dto/phone-monitoring-response.dto';

@Injectable()
export class PhoneMonitoringMapper {
  toEntities(
    endpoints: AsteriskEndpointDto[],
    contacts: AsteriskContactDto[],
  ): PhoneMonitoringEntity[] {
    const contactsByEndpoint = new Map<string, AsteriskContactDto[]>();

    for (const contact of contacts) {
      const endpointContacts = contactsByEndpoint.get(contact.endpointId) ?? [];
      endpointContacts.push(contact);
      contactsByEndpoint.set(contact.endpointId, endpointContacts);
    }

    return endpoints
      .filter((endpoint) => endpoint.isNumericExtension)
      .map((endpoint) => {
        const contact = this.pickBestContact(contactsByEndpoint.get(endpoint.id) ?? []);
        const registrationState = this.registrationState(endpoint, contact);

        return {
          endpointId: endpoint.id,
          endpointStatus: endpoint.status,
          activeChannels: endpoint.channelCount,
          contactStatus: contact?.status ?? null,
          ipAddress: contact?.ip ?? null,
          latencyMs: contact?.latencyMs ?? null,
          registrationState,
          uri: contact?.uri ?? null,
        };
      })
      .sort((left, right) => left.endpointId.localeCompare(right.endpointId, undefined, { numeric: true }));
  }

  toItemDto(entity: PhoneMonitoringEntity): PhoneMonitoringItemDto {
    return {
      endpointId: entity.endpointId,
      endpointStatus: entity.endpointStatus,
      contactStatus: entity.contactStatus,
      registrationState: entity.registrationState,
      ipAddress: entity.ipAddress,
      latencyMs: entity.latencyMs,
      uri: entity.uri,
      activeChannels: entity.activeChannels,
    };
  }

  toSummary(entities: PhoneMonitoringEntity[]): PhoneMonitoringSummaryDto {
    return {
      total: entities.length,
      registered: entities.filter((entity) => entity.registrationState === 'registered').length,
      offline: entities.filter((entity) => entity.registrationState === 'offline').length,
      unknown: entities.filter((entity) => entity.registrationState === 'unknown').length,
    };
  }

  private pickBestContact(contacts: AsteriskContactDto[]): AsteriskContactDto | undefined {
    return [...contacts].sort((left, right) => {
      const leftReachable = this.isReachable(left.status) ? 1 : 0;
      const rightReachable = this.isReachable(right.status) ? 1 : 0;

      if (rightReachable !== leftReachable) {
        return rightReachable - leftReachable;
      }

      return (left.latencyMs ?? Number.MAX_SAFE_INTEGER) - (right.latencyMs ?? Number.MAX_SAFE_INTEGER);
    })[0];
  }

  private registrationState(
    endpoint: AsteriskEndpointDto,
    contact: AsteriskContactDto | undefined,
  ): PhoneRegistrationState {
    if (contact && this.isReachable(contact.status)) {
      return 'registered';
    }

    if (contact || this.isKnownOffline(endpoint.status)) {
      return 'offline';
    }

    return 'unknown';
  }

  private isReachable(status: string): boolean {
    return ['avail', 'available', 'reachable', 'ok', 'online', 'not in use'].includes(
      status.toLowerCase(),
    );
  }

  private isKnownOffline(status: string): boolean {
    return ['unavailable', 'unreachable', 'offline'].some((value) =>
      status.toLowerCase().includes(value),
    );
  }
}
