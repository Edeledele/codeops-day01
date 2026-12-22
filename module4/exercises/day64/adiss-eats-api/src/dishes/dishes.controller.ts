import {
    Controller,
    Get,
    Post,
    Param,
    Query,
    Body,
    ParseIntPipe,
    HttpCode,
    HttpStatus,
    Res,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';

import { DishesService } from './dishes.service';

import { CreateDishDto } from './dto/create-dish.dto';

@ApiTags('dishes')
@Controller('dishes')
export class DishesController {
    constructor(
        private readonly dishesService: DishesService,
    ) { }

    // GET /api/v1/dishes
    @Get()
    @ApiOperation({ summary: 'List dishes, optionally filtered by restaurantId' })
    @ApiResponse({ status: 400, description: 'Invalid restaurantId query parameter.' })
    findAll(@Query('restaurantId') restaurantId?: string) {
        return this.dishesService.findAll(
            restaurantId === undefined
                ? undefined
                : Number(restaurantId),
        );
    }

    // GET /api/v1/dishes/:id
    @Get(':id')
    @ApiOperation({ summary: 'Get a single dish by ID' })
    @ApiResponse({ status: 400, description: 'Dish ID must be an integer.' })
    @ApiResponse({ status: 404, description: 'Dish not found.' })
    findOne(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.dishesService.findOne(id);
    }

    // POST /api/v1/dishes
    @Post()
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ summary: 'Create a new dish' })
    @ApiResponse({ status: 400, description: 'Validation failed for dish payload.' })
    create(
        @Body() dto: CreateDishDto,
        @Res({ passthrough: true }) res: Response,
    ) {
        const dish = this.dishesService.create(dto);
        res.setHeader('Location', `/api/v1/dishes/${dish.id}`);
        return dish;
    }
}
