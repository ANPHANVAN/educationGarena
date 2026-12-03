import { Global, Module } from '@nestjs/common';
import { LoggingStorageAdapter } from './logging-storage.adapter.js';
import { STORAGE_PORT } from './ports/storage.port.js';

@Global()
@Module({
  providers: [{ provide: STORAGE_PORT, useClass: LoggingStorageAdapter }],
  exports: [STORAGE_PORT],
})
export class FilesModule {}
