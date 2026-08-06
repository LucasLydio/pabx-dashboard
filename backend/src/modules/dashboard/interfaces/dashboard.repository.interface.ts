import { DashboardSnapshotEntity } from '../entities/dashboard-snapshot.entity';

export const DASHBOARD_REPOSITORY = Symbol('DASHBOARD_REPOSITORY');

export interface DashboardRepository {
  getSnapshot(): Promise<DashboardSnapshotEntity>;
}
