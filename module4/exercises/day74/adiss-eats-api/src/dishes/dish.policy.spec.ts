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

    describe('create', () => {
        it('allows an admin to create a dish for any restaurant', () => {
            expect(DishPolicy.canCreate(admin, 20)).toBe(true);
        });

        it('allows an owner to create a dish for their restaurant', () => {
            expect(DishPolicy.canCreate(restaurantOwner, 10)).toBe(true);
        });

        it('rejects an owner creating a dish for another restaurant', () => {
            expect(DishPolicy.canCreate(restaurantOwner, 20)).toBe(false);
        });

        it('rejects customers', () => {
            expect(DishPolicy.canCreate(customer, 10)).toBe(false);
        });

        it('rejects couriers', () => {
            expect(DishPolicy.canCreate(courier, 10)).toBe(false);
        });
    });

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
            expect(
                DishPolicy.can('update', customer, dish),
            ).toBe(false);
        });

        it('rejects couriers', () => {
            expect(
                DishPolicy.can('update', courier, dish),
            ).toBe(false);
        });
    });
});