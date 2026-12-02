import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';

import { OrdersService } from '../orders/orders.service';
import { FindOrdersQuery } from '../orders/dto/find-orders.query';

@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly ordersService: OrdersService) {}

  private ensureRestaurantExists(id: number): void {
    if (id <= 0) {
      throw new NotFoundException(`Restaurant with ID ${id} was not found.`);
    }
  }

  // GET /api/restaurants/:id/orders
  @Get(':id/orders')
  findOrders(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: FindOrdersQuery,
  ) {
    this.ensureRestaurantExists(id);
    return this.ordersService.findByRestaurant(id, query);
  }
}
