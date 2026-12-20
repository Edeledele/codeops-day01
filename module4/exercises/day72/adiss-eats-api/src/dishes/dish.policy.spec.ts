import { DishPolicy } from './dish.policy';
import type { AuthenticatedUser } from '../auth/jwt.strategy';
import type { Dish } from '../modules/dishes/dish.types';

describe('DishPolicy', () => {
    const dish: Dish = {
        id: 1,
        restaurantId: 10,
        name: 'Doro Wot',
        priceSantim: 45000,
    };

    const admin: AuthenticatedUser = {
        userId: 1,
        email: 'admin@test.com',
        roles: ['ADMIN'],
    };

    const restaurantOwner: AuthenticatedUser = {
        userId: 2,
        email: 'owner@test.com',
        roles: ['RESTAURANT_OWNER'],
        restaurantId: 10,
    };

    const otherOwner: AuthenticatedUser = {
        userId: 3,
        email: 'other@test.com',
        roles: ['RESTAURANT_OWNER'],
        restaurantId: 20,
    };

    const customer: AuthenticatedUser = {
        userId: 4,
        email: 'customer@test.com',
        roles: ['CUSTOMER'],
    };

    const courier: AuthenticatedUser = {
        userId: 5,
        email: 'courier@test.com',
        roles: ['COURIER'],
    };

    describe('update', () => {
        it('allows an admin to update any dish', () => {
            expect(DishPolicy.can('update', admin, dish)).toBe(true);
        });

        it('allows an owner to update their restaurant dish', () => {
            expect(
                DishPolicy.can('update', restaurantOwner, dish),
            ).toBe(true);
        });

        it('rejects an owner updating another restaurant dish', () => {
            expect(
                DishPolicy.can('update', otherOwner, dish),
            ).toBe(false);
        });

        it('rejects customers', () => {
            expect(DishPolicy.can('update', customer, dish)).toBe(false);
        });

        it('rejects couriers', () => {
            expect(DishPolicy.can('update', courier, dish)).toBe(false);
        });
    });
});