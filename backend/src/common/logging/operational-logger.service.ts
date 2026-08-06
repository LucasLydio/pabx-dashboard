import { Injectable, Logger } from '@nestjs/common';

export interface CommandLogEntry {
  commandKey: string;
  durationMs: number;
  stderr?: string;
  success: boolean;
  timestamp: string;
}

@Injectable()
export class OperationalLogger {
  private readonly logger = new Logger(OperationalLogger.name);

  logCommand(entry: CommandLogEntry): void {
    const payload = JSON.stringify(entry);

    if (entry.success) {
      this.logger.log(payload);
      return;
    }

    this.logger.warn(payload);
  }
}
