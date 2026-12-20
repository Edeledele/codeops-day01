
import {
  Injectable,
  Inject,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

import {
  DISH_REPOSITORY,
  type DishRepository,
} from '../modules/dishes/dish.repository';

import type { Dish } from '../modules/dishes/dish.types';
import type { Page } from '../modules/orders/order.types';

import { CreateDishDto } from './dto/create-dish.dto';
import { UpdateDishDto } from './dto/update-dish.dto';
import { FindDishesQuery } from './dto/find-dishes.query';

import { RESTAURANTS } from '../modules/dishes/dish.seed';

@Injectable()
export class DishesService {
  constructor(
    @Inject(DISH_REPOSITORY)
    private readonly repository: DishRepository,
    private readonly eventEmitter: EventEmitter2,
  ) { }

  findAll(
    query?: FindDishesQuery,
  ): Page<Dish>;

  findAll(
    restaurantId: number,
    query?: FindDishesQuery,
  ): Page<Dish>;

  findAll(
    restaurantIdOrQuery?: number | FindDishesQuery,
    query?: FindDishesQuery,
  ): Page<Dish> {
    const restaurantId =
      typeof restaurantIdOrQuery === 'number'
        ? restaurantIdOrQuery
        : restaurantIdOrQuery?.restaurantId;

    const pagination =
      typeof restaurantIdOrQuery === 'object'
        ? restaurantIdOrQuery
        : query ?? new FindDishesQuery();

    const dishes =
      restaurantId !== undefined
        ? this.repository.byRestaurantId(restaurantId)
        : this.repository.all();

    const items = dishes.slice(
      pagination.offset,
      pagination.offset + pagination.limit,
    );

    return {
      items,
      total: dishes.length,
      limit: pagination.limit,
      offset: pagination.offset,
    };
  }

  findOne(id: number): Dish {
    const dish = this.repository.byId(id);

    if (!dish) {
      throw new NotFoundException(
        `Dish with ID ${id} was not found.`,
      );
    }

    return dish;
  }

  create(dto: CreateDishDto): Dish {
    const restaurantExists = RESTAURANTS.some(
      (restaurant) => restaurant.id === dto.restaurantId,
    );

    if (!restaurantExists) {
      throw new NotFoundException(
        `Restaurant with ID ${dto.restaurantId} was not found.`,
      );
    }

    const dish: Dish = {
      id: Date.now(),
      restaurantId: dto.restaurantId,
      name: dto.name,
      priceSantim: dto.priceSantim,
    };

    this.repository.save(dish);

    return dish;
  }

  update(id: number, dto: UpdateDishDto): Dish {
    const dish = this.findOne(id);

    const updatedDish: Dish = {
      ...dish,
      name: dto.name ?? dish.name,
      priceSantim: dto.priceSantim ?? dish.priceSantim,
    };

    this.repository.save(updatedDish);
    this.eventEmitter.emit('dish.updated', updatedDish);

    return updatedDish;
  }
}
