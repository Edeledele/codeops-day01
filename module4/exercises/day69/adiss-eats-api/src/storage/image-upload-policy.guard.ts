
import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Inject,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';

import type { AuthenticatedUser } from '../auth/jwt.strategy';

import {
    DISH_REPOSITORY,
    type DishRepository,
} from '../modules/dishes/dish.repository';

import {
    RESTAURANT_REPOSITORY,
    type RestaurantRepository,
} from '../modules/restaurants/restaurant.repository';

import {
    IMAGE_UPLOAD_TARGET,
    type ImageUploadTarget,
} from './image-upload-policy.decorator';

interface UploadRequest extends Request {
    user?: AuthenticatedUser;
}

@Injectable()
export class ImageUploadPolicyGuard implements CanActivate {
    constructor(
        private readonly reflector: Reflector,
        @Inject(DISH_REPOSITORY)
        private readonly dishes: DishRepository,
        @Inject(RESTAURANT_REPOSITORY)
        private readonly restaurants: RestaurantRepository,
    ) { }

    canActivate(context: ExecutionContext): boolean {
        const target = this.reflector.getAllAndOverride<ImageUploadTarget>(
            IMAGE_UPLOAD_TARGET,
            [context.getHandler(), context.getClass()],
        );

        const request = context.switchToHttp().getRequest<UploadRequest>();
        const user = request.user;

        if (!user) {
            throw new ForbiddenException('Authentication is required.');
        }

        if (user.roles.includes('ADMIN')) {
            return true;
        }

        const id = Number(request.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            throw new NotFoundException('Invalid resource ID.');
        }

        let restaurantId: number;

        if (target === 'restaurant') {
            const restaurant = this.restaurants.byId(id);

            if (!restaurant) {
                throw new NotFoundException('Restaurant not found.');
            }

            restaurantId = restaurant.id;
        } else if (target === 'dish') {
            const dish = this.dishes.byId(id);

            if (!dish) {
                throw new NotFoundException('Dish not found.');
            }

            restaurantId = dish.restaurantId;
        } else {
            throw new ForbiddenException('Invalid image upload policy.');
        }

        if (
            !user.roles.includes('RESTAURANT_OWNER') ||
            user.restaurantId !== restaurantId
        ) {
            throw new ForbiddenException(
                'You can only upload images for your own restaurant.',
            );
        }

        return true;
    }
}
