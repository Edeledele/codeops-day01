import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Param,
    Body,
    Query,
    ParseIntPipe,
    HttpCode,
    HttpStatus,
    Res,
} from '@nestjs/common';
import type { Response } from 'express';

import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { FindOrdersQuery } from './dto/find-orders.query';
import { UpdateStatusDto } from './dto/update-status.dto';

@Controller('orders')
export class OrdersController {
    constructor(
        private readonly ordersService: OrdersService,
    ) { }

    // GET /api/orders
    @Get()
    findAll(@Query() query: FindOrdersQuery) {
        return this.ordersService.findAll(query);
    }

    // GET /api/orders/pending (static route placed above /:id)
    @Get('pending')
    findPending(@Query() query: FindOrdersQuery) {
        return this.ordersService.findPending(query);
    }

    // GET /api/orders/:id
    @Get(':id')
    findOne(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.ordersService.findOne(id);
    }

    // POST /api/v1/orders
    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(
        @Body() dto: CreateOrderDto,
        @Res({ passthrough: true }) res: Response,
    ) {
        const order = this.ordersService.create(dto);
        res.setHeader('Location', `/api/v1/orders/${order.id}`);
        return order;
    }

    // PATCH /api/orders/:id/status
    @Patch(':id/status')
    updateStatus(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateStatusDto,
    ) {
        return this.ordersService.updateStatus(id, dto.status);
    }

    // DELETE /api/orders/:id
    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param('id', ParseIntPipe) id: number): void {
        this.ordersService.remove(id);
    }
}
