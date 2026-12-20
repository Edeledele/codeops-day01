import { Module } from '@nestjs/common';

import { OrdersModule } from '../orders/orders.module';
import { RestaurantsController } from './restaurants.controller';

@Module({
  imports: [OrdersModule],
  controllers: [RestaurantsController],
})
export class RestaurantsModule {}
