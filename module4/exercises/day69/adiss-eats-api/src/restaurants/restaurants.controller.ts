
import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';

import { OrdersService } from '../orders/orders.service';
import { FindOrdersQuery } from '../orders/dto/find-orders.query';
import { RESTAURANTS } from '../modules/dishes/dish.seed';

@ApiTags('restaurants')
@SkipThrottle()
@Controller('restaurants')
export class RestaurantsController {
  constructor(
    private readonly ordersService: OrdersService,
  ) { }

  @Get(':id/orders')
  @ApiOperation({
    summary: 'List orders for a specific restaurant',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid restaurant ID or query parameter.',
  })
  @ApiResponse({
    status: 404,
    description: 'Restaurant not found.',
  })
  findOrders(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: FindOrdersQuery,
  ) {
    const restaurantExists = RESTAURANTS.some(
      (restaurant) => restaurant.id === id,
    );

    if (!restaurantExists) {
      throw new NotFoundException(
        `Restaurant with ID ${id} was not found.`,
      );
    }

    return this.ordersService.findByRestaurant(id, query);
  }
}
