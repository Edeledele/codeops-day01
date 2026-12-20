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
  UseGuards,
} from '@nestjs/common';

import {
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import type { Response } from 'express';

import { DishesService } from './dishes.service';
import { CreateDishDto } from './dto/create-dish.dto';
import { UpdateDishDto } from './dto/update-dish.dto';
import { FindDishesQuery } from './dto/find-dishes.query';

import { DishPolicyGuard } from './guards/dish-policy.guard';
import { CheckDishPolicy } from './decorators/check-dish-policy.decorator';

@ApiTags('dishes')
@Controller('dishes')
export class DishesController {
  constructor(
    private readonly dishesService: DishesService,
  ) {}

  @Get()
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
  @ApiOperation({ summary: 'Get a single dish by ID' })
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
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new dish' })
  @ApiResponse({
    status: 400,
    description: 'Validation failed for dish payload.',
  })
  create(
    @Body() dto: CreateDishDto,
    @Res({ passthrough: true }) res: Response,
  ) {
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
