import {
  ActiveChannelSummaryDto,
  AsteriskContactDto,
  AsteriskEndpointDto,
  SystemResourceSummaryDto,
  UptimeSummaryDto,
} from '../../../integrations/asterisk/dto/asterisk-health.dto';

export interface DashboardSnapshotEntity {
  channels: ActiveChannelSummaryDto;
  contacts: AsteriskContactDto[];
  endpoints: AsteriskEndpointDto[];
  isOnline: boolean;
  resources: SystemResourceSummaryDto;
  uptime: UptimeSummaryDto;
}
