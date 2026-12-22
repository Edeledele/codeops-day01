import { ForbiddenException } from '@nestjs/common';

import type { AuthenticatedUser } from '../auth/jwt.strategy';
import type { Dish } from '../modules/dishes/dish.types';

export type DishPolicyAction = 'update';

export class DishPolicy {
    static can(
        action: DishPolicyAction,
        user: AuthenticatedUser,
        dish: Dish,
    ): boolean {
        switch (action) {
            case 'update':
                return this.update(user, dish);
        }
    }

    static canCreate(
        user: AuthenticatedUser,
        restaurantId: number,
    ): boolean {
        if (user.roles.includes('ADMIN')) {
            return true;
        }

        return (
            user.roles.includes('RESTAURANT_OWNER') &&
            user.restaurantId === restaurantId
        );
    }

    static update(
        user: AuthenticatedUser,
        dish: Dish,
    ): boolean {
        if (user.roles.includes('ADMIN')) {
            return true;
        }

        return (
            user.roles.includes('RESTAURANT_OWNER') &&
            user.restaurantId === dish.restaurantId
        );
    }

    static assertCanCreate(
        user: AuthenticatedUser,
        restaurantId: number,
    ): void {
        if (!this.canCreate(user, restaurantId)) {
            throw new ForbiddenException(
                'You are not allowed to create dishes for this restaurant.',
            );
        }
    }
}