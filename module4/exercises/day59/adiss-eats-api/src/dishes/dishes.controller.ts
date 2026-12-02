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
import type { Response } from 'express';

import { DishesService } from './dishes.service';

import { CreateDishDto } from './dto/create-dish.dto';

@Controller('dishes')
export class DishesController {
    constructor(
        private readonly dishesService: DishesService,
    ) { }

    // GET /api/dishes
    @Get()
    findAll(@Query('restaurantId') restaurantId?: string) {
        return this.dishesService.findAll(
            restaurantId === undefined
                ? undefined
                : Number(restaurantId),
        );
    }

    // GET /api/dishes/:id
    @Get(':id')
    findOne(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.dishesService.findOne(id);
    }

    // POST /api/v1/dishes
    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(
        @Body() dto: CreateDishDto,
        @Res({ passthrough: true }) res: Response,
    ) {
        const dish = this.dishesService.create(dto);
        res.setHeader('Location', `/api/v1/dishes/${dish.id}`);
        return dish;
    }
}
