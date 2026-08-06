import { Injectable } from '@nestjs/common';
import { AsteriskCommandKey } from '../../../integrations/asterisk/asterisk-command.enum';
import { AsteriskService } from '../../../integrations/asterisk/asterisk.service';
import {
  parseCoreShowChannels,
  parseCoreShowUptime,
  parsePjsipShowContacts,
  parsePjsipShowEndpoints,
  parseSystemResources,
} from '../../../integrations/asterisk/parsers/asterisk-output.parsers';
import { DashboardSnapshotEntity } from '../entities/dashboard-snapshot.entity';
import { DashboardRepository } from '../interfaces/dashboard.repository.interface';

@Injectable()
export class AsteriskDashboardRepository implements DashboardRepository {
  constructor(private readonly asteriskService: AsteriskService) {}

  async getSnapshot(): Promise<DashboardSnapshotEntity> {
    const [
      uptimeResult,
      channelsResult,
      endpointsResult,
      contactsResult,
      cpuLoadResult,
      cpuCoresResult,
      memoryResult,
      diskResult,
    ] = await Promise.all([
      this.asteriskService.execute(AsteriskCommandKey.CoreShowUptime),
      this.asteriskService.execute(AsteriskCommandKey.CoreShowChannels),
      this.asteriskService.execute(AsteriskCommandKey.PjsipShowEndpoints),
      this.asteriskService.execute(AsteriskCommandKey.PjsipShowContacts),
      this.asteriskService.execute(AsteriskCommandKey.LinuxCpuLoad),
      this.asteriskService.execute(AsteriskCommandKey.LinuxCpuCores),
      this.asteriskService.execute(AsteriskCommandKey.LinuxMemory),
      this.asteriskService.execute(AsteriskCommandKey.LinuxDisk),
    ]);

    return {
      isOnline: [uptimeResult, channelsResult, endpointsResult, contactsResult].some(
        (result) => result.success,
      ),
      uptime: parseCoreShowUptime(uptimeResult.stdout),
      channels: parseCoreShowChannels(channelsResult.stdout),
      endpoints: parsePjsipShowEndpoints(endpointsResult.stdout),
      contacts: parsePjsipShowContacts(contactsResult.stdout),
      resources: parseSystemResources(
        cpuLoadResult.stdout,
        cpuCoresResult.stdout,
        memoryResult.stdout,
        diskResult.stdout,
      ),
    };
  }
}
