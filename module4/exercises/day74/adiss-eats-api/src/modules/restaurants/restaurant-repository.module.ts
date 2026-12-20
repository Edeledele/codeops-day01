import { Module } from '@nestjs/common';

import {
  RESTAURANT_REPOSITORY,
  InMemoryRestaurantRepository,
} from './restaurant.repository';

import { RESTAURANTS } from '../dishes/dish.seed';

@Module({
  providers: [
    {
      provide: RESTAURANT_REPOSITORY,
      useFactory: () => new InMemoryRestaurantRepository(RESTAURANTS),
    },
  ],
  exports: [RESTAURANT_REPOSITORY],
})
export class RestaurantRepositoryModule {}
