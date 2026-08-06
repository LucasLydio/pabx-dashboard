export type ConnectionStatus = 'not_configured' | 'ready';
export type SshAuthMethod = 'not_configured' | 'password' | 'private_key';
export type SshProfile = 'monitor' | 'admin';
export type PrivateKeyReadiness = 'not_used' | 'readable' | 'not_readable';

export interface ConnectionStatusResponse {
  activeProfile: SshProfile;
  authenticationConfigured: boolean;
  authMethod: SshAuthMethod;
  availableProfiles: SshProfile[];
  hostConfigured: boolean;
  lastUpdatedAt: string;
  message: string;
  passwordConfigured: boolean;
  profileConfigured: boolean;
  privateKeyConfigured: boolean;
  privateKeyReadable: PrivateKeyReadiness;
  sshEnabled: boolean;
  status: ConnectionStatus;
  usernameConfigured: boolean;
}

export interface ConnectionChecklistItem {
  label: string;
  ready: boolean;
  value: string;
}
