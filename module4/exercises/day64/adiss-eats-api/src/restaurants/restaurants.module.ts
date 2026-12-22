
import { Module } from '@nestjs/common';

import { OrdersModule } from '../orders/orders.module';
import { RestaurantsController } from './restaurants.controller';

import {
  RESTAURANT_REPOSITORY,
  InMemoryRestaurantRepository,
} from '../modules/restaurants/restaurant.repository';

import { RESTAURANTS } from '../modules/dishes/dish.seed';

@Module({
  imports: [OrdersModule],
  controllers: [RestaurantsController],
  providers: [
    {
      provide: RESTAURANT_REPOSITORY,
      useFactory: () => new InMemoryRestaurantRepository(RESTAURANTS),
    },
  ],
  exports: [RESTAURANT_REPOSITORY],
})
export class RestaurantsModule {}
