import { AsteriskCommandKey } from '../asterisk-command.enum';

export interface AsteriskCommandResult {
  commandKey: AsteriskCommandKey;
  durationMs: number;
  stderr: string;
  stdout: string;
  success: boolean;
}
