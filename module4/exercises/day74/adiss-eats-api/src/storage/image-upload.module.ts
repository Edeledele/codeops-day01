import { Module } from '@nestjs/common';

import { DishesModule } from '../dishes/dishes.module';
import { RestaurantRepositoryModule } from '../modules/restaurants/restaurant-repository.module';
import { StorageModule } from './storage.module';

import { ImageUploadController } from './image-upload.controller';
import { ImageUploadService } from './image-upload.service';
import { ImageUploadPolicyGuard } from './image-upload-policy.guard';

@Module({
    imports: [
        DishesModule,
        RestaurantRepositoryModule,
        StorageModule,
    ],
    controllers: [ImageUploadController],
    providers: [ImageUploadService, ImageUploadPolicyGuard],
})
export class ImageUploadModule { }