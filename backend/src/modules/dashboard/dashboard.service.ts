import { Inject, Injectable } from '@nestjs/common';
import { DashboardResponseDto } from './dto/dashboard-response.dto';
import {
  DASHBOARD_REPOSITORY,
  DashboardRepository,
} from './interfaces/dashboard.repository.interface';
import { DashboardMapper } from './mappers/dashboard.mapper';

@Injectable()
export class DashboardService {
  constructor(
    @Inject(DASHBOARD_REPOSITORY)
    private readonly dashboardRepository: DashboardRepository,
    private readonly dashboardMapper: DashboardMapper,
  ) {}

  async getDashboard(): Promise<DashboardResponseDto> {
    const snapshot = await this.dashboardRepository.getSnapshot();
    return this.dashboardMapper.toResponse(snapshot);
  }
}
