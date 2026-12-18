import {
    Inject,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';

import {
    DISH_REPOSITORY,
    type DishRepository,
} from '../modules/dishes/dish.repository';
import {
    RESTAURANT_REPOSITORY,
    type RestaurantRepository,
} from '../modules/restaurants/restaurant.repository';

import { STORAGE_SERVICE, type StorageService } from './storage.service';
import { ImageProcessorService } from './image-processor.service';

@Injectable()
export class ImageUploadService {
    constructor(
        @Inject(DISH_REPOSITORY)
        private readonly dishes: DishRepository,
        @Inject(RESTAURANT_REPOSITORY)
        private readonly restaurants: RestaurantRepository,
        @Inject(STORAGE_SERVICE)
        private readonly storage: StorageService,
        private readonly processor: ImageProcessorService,
    ) { }

    private async cleanup(keys: string[]): Promise<void> {
        await Promise.allSettled(
            keys.map((key) => this.storage.delete(key)),
        );
    }

    private async storeAndUpdate(
        buffer: Buffer,
        updateRecord: (imageKey: string, thumbnailKey: string) => void,
        oldKeys: string[],
    ): Promise<{ imageKey: string; thumbnailKey: string }> {
        const processed = await this.processor.process(buffer);
        const id = randomUUID();

        const imageKey = `${id}.webp`;
        const thumbnailKey = `${id}-thumbnail.webp`;
        const newKeys = [imageKey, thumbnailKey];

        try {
            await this.storage.save(imageKey, processed.main);
            await this.storage.save(thumbnailKey, processed.thumbnail);
            updateRecord(imageKey, thumbnailKey);
        } catch (error: unknown) {
            await this.cleanup(newKeys);
            throw error;
        }

        await this.cleanup(oldKeys);

        return { imageKey, thumbnailKey };
    }

    async uploadDish(id: number, buffer: Buffer) {
        const dish = this.dishes.byId(id);
        if (!dish) throw new NotFoundException('Dish not found.');

        return this.storeAndUpdate(
            buffer,
            (imageKey, thumbnailKey) => {
                this.dishes.save({ ...dish, imageKey, thumbnailKey });
            },
            [dish.imageKey, dish.thumbnailKey].filter(
                (key): key is string => Boolean(key),
            ),
        );
    }

    async uploadRestaurant(id: number, buffer: Buffer) {
        const restaurant = this.restaurants.byId(id);
        if (!restaurant) throw new NotFoundException('Restaurant not found.');

        return this.storeAndUpdate(
            buffer,
            (imageKey, thumbnailKey) => {
                this.restaurants.save({ ...restaurant, imageKey, thumbnailKey });
            },
            [restaurant.imageKey, restaurant.thumbnailKey].filter(
                (key): key is string => Boolean(key),
            ),
        );
    }
}