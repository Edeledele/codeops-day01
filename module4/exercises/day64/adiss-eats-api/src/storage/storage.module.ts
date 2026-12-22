
import { Module } from '@nestjs/common';

import { STORAGE_SERVICE } from './storage.service';
import { LocalStorageService } from './local-storage.service';
import { ImageProcessorService } from './image-processor.service';

@Module({
  providers: [
    {
      provide: STORAGE_SERVICE,
      useClass: LocalStorageService,
    },
    ImageProcessorService,
  ],
  exports: [STORAGE_SERVICE, ImageProcessorService],
})
export class StorageModule {}
