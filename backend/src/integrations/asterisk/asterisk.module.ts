import { Module } from '@nestjs/common';
import { LoggingModule } from '../../common/logging/logging.module';
import { AsteriskService } from './asterisk.service';

@Module({
  imports: [LoggingModule],
  providers: [AsteriskService],
  exports: [AsteriskService],
})
export class AsteriskModule {}
