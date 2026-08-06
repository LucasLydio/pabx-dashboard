import {
  AsteriskConnectionStatus,
  AsteriskSshAuthMethod,
  AsteriskSshProfile,
  PrivateKeyReadiness,
} from '../../../integrations/asterisk/dto/asterisk-connection-status.dto';

export interface ConnectionStatusResponseDto {
  activeProfile: AsteriskSshProfile;
  authenticationConfigured: boolean;
  authMethod: AsteriskSshAuthMethod;
  availableProfiles: AsteriskSshProfile[];
  hostConfigured: boolean;
  lastUpdatedAt: string;
  message: string;
  passwordConfigured: boolean;
  profileConfigured: boolean;
  privateKeyConfigured: boolean;
  privateKeyReadable: PrivateKeyReadiness;
  sshEnabled: boolean;
  status: AsteriskConnectionStatus;
  usernameConfigured: boolean;
}
