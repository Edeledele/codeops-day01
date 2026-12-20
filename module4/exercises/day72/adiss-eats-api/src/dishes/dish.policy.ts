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

    static update(user: AuthenticatedUser, dish: Dish): boolean {
        if (user.roles.includes('ADMIN')) {
            return true;
        }

        return (
            user.roles.includes('RESTAURANT_OWNER') &&
            user.restaurantId === dish.restaurantId
        );
    }
}