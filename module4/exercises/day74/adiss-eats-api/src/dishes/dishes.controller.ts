import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Query,
  Body,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  Res,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import type { Request, Response } from 'express';

import { DishesService } from './dishes.service';
import { CreateDishDto } from './dto/create-dish.dto';
import { UpdateDishDto } from './dto/update-dish.dto';
import { FindDishesQuery } from './dto/find-dishes.query';

import { DishPolicy } from './dish.policy';
import { DishPolicyGuard } from './guards/dish-policy.guard';
import { CheckDishPolicy } from './decorators/check-dish-policy.decorator';

import { Roles } from '../common/decorators/roles.decorator';
import type { AuthenticatedUser } from '../auth/jwt.strategy';

interface RequestWithUser extends Request {
  user: AuthenticatedUser;
}

@ApiTags('dishes')
@Controller('dishes')
export class DishesController {
  constructor(
    private readonly dishesService: DishesService,
  ) { }

  @Get()
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'List dishes with pagination and optional restaurant filter',
  })
  @ApiResponse({
    status: 200,
    description: 'Paginated list of dishes.',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid query parameters.',
  })
  findAll(@Query() query: FindDishesQuery) {
    return this.dishesService.findAll(query);
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get a single dish by ID',
  })
  @ApiResponse({
    status: 400,
    description: 'Dish ID must be an integer.',
  })
  @ApiResponse({
    status: 404,
    description: 'Dish not found.',
  })
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.dishesService.findOne(id);
  }

  @Post()
  @Roles('ADMIN', 'RESTAURANT_OWNER')
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Create a dish for an authorized restaurant',
  })
  @ApiResponse({
    status: 201,
    description: 'Dish created successfully.',
  })
  @ApiResponse({
    status: 400,
    description: 'Validation failed for dish payload.',
  })
  @ApiResponse({
    status: 403,
    description: 'User cannot create dishes for this restaurant.',
  })
  create(
    @Body() dto: CreateDishDto,
    @Req() req: RequestWithUser,
    @Res({ passthrough: true }) res: Response,
  ) {
    DishPolicy.assertCanCreate(
      req.user,
      dto.restaurantId,
    );

    const dish = this.dishesService.create(dto);

    res.setHeader(
      'Location',
      `/api/v1/dishes/${dish.id}`,
    );

    return dish;
  }

  @Patch(':id')
  @UseGuards(DishPolicyGuard)
  @CheckDishPolicy('update')
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Update a dish using DishPolicy authorization',
  })
  @ApiResponse({
    status: 200,
    description: 'Dish updated successfully.',
  })
  @ApiResponse({
    status: 403,
    description: 'User is not allowed to update this dish.',
  })
  @ApiResponse({
    status: 404,
    description: 'Dish not found.',
  })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDishDto,
  ) {
    return this.dishesService.update(id, dto);
  }
}