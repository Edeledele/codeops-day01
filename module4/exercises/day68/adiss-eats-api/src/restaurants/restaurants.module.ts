import { Module } from '@nestjs/common';

import { OrdersModule } from '../orders/orders.module';
import { RestaurantsController } from './restaurants.controller';
import { RestaurantRepositoryModule } from '../modules/restaurants/restaurant-repository.module';

@Module({
  imports: [OrdersModule, RestaurantRepositoryModule],
  controllers: [RestaurantsController],
})
export class RestaurantsModule {}
