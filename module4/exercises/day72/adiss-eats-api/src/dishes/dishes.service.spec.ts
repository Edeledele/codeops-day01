import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';

import { DishesService } from './dishes.service';
import { DISH_REPOSITORY } from '../modules/dishes/dish.repository';
import type { Dish } from '../modules/dishes/dish.types';

describe('DishesService', () => {
    let service: DishesService;

    const dish: Dish = {
        id: 1,
        restaurantId: 10,
        name: 'Doro Wot',
        priceSantim: 45000,
    };

    const repositoryMock = {
        all: jest.fn(),
        byId: jest.fn(),
        byRestaurantId: jest.fn(),
        save: jest.fn(),
    };

    beforeEach(async () => {
        jest.clearAllMocks();

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                DishesService,
                {
                    provide: DISH_REPOSITORY,
                    useValue: repositoryMock,
                },
            ],
        }).compile();

        service = module.get<DishesService>(DishesService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('update', () => {
        it('updates a dish name', () => {
            repositoryMock.byId.mockReturnValue(dish);

            const result = service.update(1, {
                name: 'Special Doro Wot',
            });

            expect(result.name).toBe('Special Doro Wot');
            expect(result.priceSantim).toBe(45000);
            expect(repositoryMock.save).toHaveBeenCalledWith(result);
        });

        it('updates a dish price', () => {
            repositoryMock.byId.mockReturnValue(dish);

            const result = service.update(1, {
                priceSantim: 50000,
            });

            expect(result.priceSantim).toBe(50000);
            expect(result.name).toBe('Doro Wot');
            expect(repositoryMock.save).toHaveBeenCalledWith(result);
        });

        it('preserves restaurant ownership', () => {
            repositoryMock.byId.mockReturnValue(dish);

            const result = service.update(1, {
                name: 'Updated Dish',
            });

            expect(result.restaurantId).toBe(10);
        });

        it('rejects updating a dish that does not exist', () => {
            repositoryMock.byId.mockReturnValue(undefined);

            expect(() =>
                service.update(99, { name: 'Updated Dish' }),
            ).toThrow(NotFoundException);

            expect(repositoryMock.save).not.toHaveBeenCalled();
        });
    });
});