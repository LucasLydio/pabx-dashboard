import { IsIn } from 'class-validator';
import { AsteriskSshProfile } from './asterisk-connection-status.dto';

export class UpdateSshProfileDto {
  @IsIn(['monitor', 'admin'])
  profile!: AsteriskSshProfile;
}
