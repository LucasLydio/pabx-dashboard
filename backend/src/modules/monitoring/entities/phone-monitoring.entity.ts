export type PhoneRegistrationState = 'registered' | 'offline' | 'unknown';

export interface PhoneMonitoringEntity {
  activeChannels: number;
  contactStatus: string | null;
  endpointId: string;
  endpointStatus: string;
  ipAddress: string | null;
  latencyMs: number | null;
  registrationState: PhoneRegistrationState;
  uri: string | null;
}
