export type AsteriskConnectionStatus = 'not_configured' | 'ready';
export type AsteriskSshAuthMethod = 'not_configured' | 'password' | 'private_key';
export type AsteriskSshProfile = 'monitor' | 'admin';
export type PrivateKeyReadiness = 'not_used' | 'readable' | 'not_readable';

export interface AsteriskConnectionStatusDto {
  activeProfile: AsteriskSshProfile;
  authenticationConfigured: boolean;
  authMethod: AsteriskSshAuthMethod;
  availableProfiles: AsteriskSshProfile[];
  hostConfigured: boolean;
  message: string;
  passwordConfigured: boolean;
  profileConfigured: boolean;
  privateKeyConfigured: boolean;
  privateKeyReadable: PrivateKeyReadiness;
  sshEnabled: boolean;
  status: AsteriskConnectionStatus;
  usernameConfigured: boolean;
}
