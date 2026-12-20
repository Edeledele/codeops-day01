
import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { EventEmitter2 } from '@nestjs/event-emitter';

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

    const eventEmitterMock = {
        emit: jest.fn(),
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
                {
                    provide: EventEmitter2,
                    useValue: eventEmitterMock,
                },
            ],
        }).compile();

        service = module.get<DishesService>(DishesService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    describe('findAll', () => {
        it('returns a paginated list of dishes', () => {
            repositoryMock.all.mockReturnValue([dish]);

            const result = service.findAll();

            expect(result).toEqual({
                items: [dish],
                total: 1,
                limit: 20,
                offset: 0,
            });
        });

        it('applies limit and offset', () => {
            const dishes = [
                dish,
                { ...dish, id: 2, name: 'Kitfo' },
                { ...dish, id: 3, name: 'Tibs' },
            ];

            repositoryMock.all.mockReturnValue(dishes);

            const result = service.findAll({
                limit: 1,
                offset: 1,
            });

            expect(result.items).toEqual([dishes[1]]);
            expect(result.total).toBe(3);
            expect(result.limit).toBe(1);
            expect(result.offset).toBe(1);
        });

        it('filters dishes by restaurant and paginates', () => {
            repositoryMock.byRestaurantId.mockReturnValue([dish]);

            const result = service.findAll(10);

            expect(repositoryMock.byRestaurantId).toHaveBeenCalledWith(10);
            expect(result.items).toEqual([dish]);
            expect(result.total).toBe(1);
        });
    });

    describe('update', () => {
        it('updates a dish name and emits one event', () => {
            repositoryMock.byId.mockReturnValue(dish);

            const result = service.update(1, {
                name: 'Special Doro Wot',
            });

            expect(result.name).toBe('Special Doro Wot');
            expect(result.priceSantim).toBe(45000);
            expect(repositoryMock.save).toHaveBeenCalledWith(result);
            expect(eventEmitterMock.emit).toHaveBeenCalledTimes(1);
            expect(eventEmitterMock.emit).toHaveBeenCalledWith(
                'dish.updated',
                result,
            );
        });

        it('updates a dish price and emits one event', () => {
            repositoryMock.byId.mockReturnValue(dish);

            const result = service.update(1, {
                priceSantim: 50000,
            });

            expect(result.priceSantim).toBe(50000);
            expect(result.name).toBe('Doro Wot');
            expect(eventEmitterMock.emit).toHaveBeenCalledTimes(1);
            expect(eventEmitterMock.emit).toHaveBeenCalledWith(
                'dish.updated',
                result,
            );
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
            expect(eventEmitterMock.emit).not.toHaveBeenCalled();
        });
    });
});
