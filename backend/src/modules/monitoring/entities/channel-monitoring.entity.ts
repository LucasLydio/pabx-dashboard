export interface ChannelMonitoringEntity {
  application: string | null;
  applicationData: string | null;
  channel: string;
  driver: string | null;
  endpoint: string | null;
  location: string;
  state: string;
}
