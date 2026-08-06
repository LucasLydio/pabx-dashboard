import { Injectable } from '@nestjs/common';
import {
  AsteriskAorContactDto,
  AsteriskEndpointDto,
} from '../../../integrations/asterisk/dto/asterisk-health.dto';
import {
  EndpointMonitoringItemDto,
  EndpointMonitoringSummaryDto,
} from '../dto/endpoint-monitoring-response.dto';
import {
  EndpointAvailability,
  EndpointClassification,
  EndpointMonitoringEntity,
  RttQuality,
} from '../entities/endpoint-monitoring.entity';

@Injectable()
export class EndpointMonitoringMapper {
  toEntities(
    endpoints: AsteriskEndpointDto[],
    aorContactsByEndpointId: Record<string, AsteriskAorContactDto[]> = {},
  ): EndpointMonitoringEntity[] {
    return endpoints
      .map((endpoint) => {
        const contact = this.pickBestContact(aorContactsByEndpointId[endpoint.id] ?? []);

        return {
          id: endpoint.id,
          status: endpoint.status,
          channelCount: endpoint.channelCount,
          classification: this.classification(endpoint),
          availability: this.availability(endpoint.status),
          contactUri: contact?.contactUri ?? null,
          ipAddress: contact?.ipAddress ?? null,
          qualifyStatus: contact?.qualifyStatus ?? null,
          rttMs: contact?.rttMs ?? null,
          rttQuality: this.rttQuality(contact?.rttMs ?? null),
        };
      })
      .sort((left, right) => left.id.localeCompare(right.id, undefined, { numeric: true }));
  }

  toItemDto(entity: EndpointMonitoringEntity): EndpointMonitoringItemDto {
    return {
      id: entity.id,
      status: entity.status,
      channelCount: entity.channelCount,
      classification: entity.classification,
      availability: entity.availability,
      contactUri: entity.contactUri,
      ipAddress: entity.ipAddress,
      qualifyStatus: entity.qualifyStatus,
      rttMs: entity.rttMs,
      rttQuality: entity.rttQuality,
    };
  }

  toSummary(entities: EndpointMonitoringEntity[]): EndpointMonitoringSummaryDto {
    return {
      total: entities.length,
      numericExtensions: entities.filter((entity) => entity.classification === 'extension').length,
      nonNumericEndpoints: entities.filter(
        (entity) => entity.classification === 'trunk-or-service',
      ).length,
      available: entities.filter((entity) => entity.availability === 'available').length,
      unavailable: entities.filter((entity) => entity.availability === 'unavailable').length,
      unknown: entities.filter((entity) => entity.availability === 'unknown').length,
    };
  }

  private classification(endpoint: AsteriskEndpointDto): EndpointClassification {
    return endpoint.isNumericExtension ? 'extension' : 'trunk-or-service';
  }

  private pickBestContact(contacts: AsteriskAorContactDto[]): AsteriskAorContactDto | undefined {
    return [...contacts].sort((left, right) => {
      const leftReachable = this.isReachable(left.qualifyStatus) ? 1 : 0;
      const rightReachable = this.isReachable(right.qualifyStatus) ? 1 : 0;

      if (rightReachable !== leftReachable) {
        return rightReachable - leftReachable;
      }

      return (left.rttMs ?? Number.MAX_SAFE_INTEGER) - (right.rttMs ?? Number.MAX_SAFE_INTEGER);
    })[0];
  }

  private availability(status: string): EndpointAvailability {
    const normalized = status.toLowerCase();

    if (this.isReachable(normalized)) {
      return 'available';
    }

    if (['unavail', 'unavailable', 'unreachable', 'offline'].some((value) => normalized.includes(value))) {
      return 'unavailable';
    }

    return 'unknown';
  }

  private isReachable(status: string): boolean {
    return ['avail', 'available', 'reachable', 'ok', 'online', 'not in use'].includes(
      status.toLowerCase(),
    );
  }

  private rttQuality(rttMs: number | null): RttQuality {
    if (rttMs === null) {
      return 'unknown';
    }

    if (rttMs < 80) {
      return 'good';
    }

    if (rttMs <= 150) {
      return 'warning';
    }

    return 'critical';
  }
}
