import { Module } from '@nestjs/common';

import { DishesController } from './dishes.controller';
import { DishesService } from './dishes.service';
import { DishPolicyGuard } from './guards/dish-policy.guard';

import {
  DISH_REPOSITORY,
  InMemoryDishRepository,
} from '../modules/dishes/dish.repository';

import { INITIAL_DISHES } from '../modules/dishes/dish.seed';

@Module({
  controllers: [DishesController],
  providers: [
    DishesService,
    DishPolicyGuard,
    {
      provide: DISH_REPOSITORY,
      useFactory: () =>
        new InMemoryDishRepository(INITIAL_DISHES),
    },
  ],
  exports: [DISH_REPOSITORY, DishesService],
})
export class DishesModule { }