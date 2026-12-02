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
} from '@nestjs/common';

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

    // POST /api/orders
    @Post()
    create(@Body() dto: CreateOrderDto) {
        return this.ordersService.create(dto);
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
