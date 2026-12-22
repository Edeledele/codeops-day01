import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseIntPipe,
  Query,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';

import { OrdersService } from '../orders/orders.service';
import { FindOrdersQuery } from '../orders/dto/find-orders.query';
import { DishesService } from '../dishes/dishes.service';
import { RESTAURANTS } from '../modules/dishes/dish.seed';
import { Roles } from '../common/decorators/roles.decorator';
import type { AuthenticatedUser } from '../auth/jwt.strategy';

interface RequestWithUser extends Request {
  user?: AuthenticatedUser;
}

@ApiTags('restaurants')
@SkipThrottle()
@Controller('restaurants')
export class RestaurantsController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly dishesService: DishesService,
  ) {}

  @Get(':id/dishes')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'List dishes belonging to a specific restaurant',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid restaurant ID.',
  })
  @ApiResponse({
    status: 404,
    description: 'Restaurant not found.',
  })
  findDishes(
    @Param('id', ParseIntPipe) id: number,
  ) {
    const restaurantExists = RESTAURANTS.some(
      (restaurant) => restaurant.id === id,
    );

    if (!restaurantExists) {
      throw new NotFoundException(
        `Restaurant with ID ${id} was not found.`,
      );
    }

    return this.dishesService.findAll(id);
  }

  @Get(':id/orders')
  @Roles('ADMIN', 'RESTAURANT_OWNER')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'List orders for a restaurant owned by the authenticated user or any restaurant for an administrator',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid restaurant ID or query parameter.',
  })
  @ApiResponse({
    status: 403,
    description: 'You cannot view orders for this restaurant.',
  })
  @ApiResponse({
    status: 404,
    description: 'Restaurant not found.',
  })
  findOrders(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: FindOrdersQuery,
    @Req() req: RequestWithUser,
  ) {
    const restaurantExists = RESTAURANTS.some(
      (restaurant) => restaurant.id === id,
    );

    if (!restaurantExists) {
      throw new NotFoundException(
        `Restaurant with ID ${id} was not found.`,
      );
    }

    return this.ordersService.findByRestaurantForUser(
      id,
      query,
      req.user!,
    );
  }
}