import { Module } from '@nestjs/common';
import { LoggingModule } from '../../common/logging/logging.module';
import { AsteriskCommandCacheService } from './asterisk-command-cache.service';
import { AsteriskService } from './asterisk.service';

@Module({
  imports: [LoggingModule],
  providers: [AsteriskCommandCacheService, AsteriskService],
  exports: [AsteriskService],
})
export class AsteriskModule {}
