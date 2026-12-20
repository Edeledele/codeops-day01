import { Module } from '@nestjs/common';

import { OrdersModule } from './orders/orders.module';
import { DishesModule } from './dishes/dishes.module';
import { RestaurantsModule } from './restaurants/restaurants.module';

@Module({
  imports: [
    OrdersModule,
    DishesModule,
    RestaurantsModule,
  ],
})
export class AppModule { }