import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { DishesModule } from '../dishes/dishes.module';

import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { OrdersGateway } from './orders.gateway';

import { OrderService } from '../modules/orders/order.service';

import {
  ORDER_REPOSITORY,
  InMemoryOrderRepository,
} from '../modules/orders/order.repository';

@Module({
  imports: [
    AuthModule,
    NotificationsModule,
    DishesModule,
  ],
  controllers: [OrdersController],
  providers: [
    OrdersService,
    OrdersGateway,
    OrderService,
    {
      provide: ORDER_REPOSITORY,
      useClass: InMemoryOrderRepository,
    },
  ],
  exports: [OrdersService, ORDER_REPOSITORY],
})
export class OrdersModule {}