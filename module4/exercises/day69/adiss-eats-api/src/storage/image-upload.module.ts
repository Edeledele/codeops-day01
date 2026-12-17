import { Module } from '@nestjs/common';

import { DishesModule } from '../dishes/dishes.module';
import { RestaurantsModule } from '../restaurants/restaurants.module';
import { StorageModule } from './storage.module';

import { ImageUploadController } from './image-upload.controller';
import { ImageUploadService } from './image-upload.service';
import { ImageUploadPolicyGuard } from './image-upload-policy.guard';

@Module({
    imports: [DishesModule, RestaurantsModule, StorageModule],
    controllers: [ImageUploadController],
    providers: [ImageUploadService, ImageUploadPolicyGuard],
})
export class ImageUploadModule { }