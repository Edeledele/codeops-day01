import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { OrdersModule } from '../orders/orders.module';
import { SeedService } from './seed.service';

@Module({
  imports: [UsersModule, OrdersModule],
  providers: [SeedService],
})
export class SeedModule {}
