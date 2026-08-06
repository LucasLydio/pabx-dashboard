import { Module } from '@nestjs/common';
import { OperationalLogger } from './operational-logger.service';

@Module({
  providers: [OperationalLogger],
  exports: [OperationalLogger],
})
export class LoggingModule {}
