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
    UseGuards,
} from '@nestjs/common';
import {
    ApiOperation,
    ApiResponse,
    ApiSecurity,
    ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';

import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { FindOrdersQuery } from './dto/find-orders.query';
import { UpdateStatusDto } from './dto/update-status.dto';
import type { Area } from '../modules/orders/order.types';
import { ApiKeyGuard } from '../common/guards/api-key.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { ParseAreaPipe } from '../common/pipes/parse-area.pipe';

@ApiTags('orders')
@Controller('orders')
export class OrdersController {
    constructor(
        private readonly ordersService: OrdersService,
    ) { }

    // GET /api/v1/orders
    @Get()
    @ApiOperation({ summary: 'List orders with filtering, sorting, and pagination' })
    @ApiResponse({ status: 400, description: 'Invalid query parameter or area.' })
    findAll(
        @Query() query: FindOrdersQuery,
        @Query('area', ParseAreaPipe) area?: Area,
    ) {
        return this.ordersService.findAll({
            ...query,
            area: area ? [area] : query.area,
        });
    }

    // GET /api/v1/orders/pending (static route placed above /:id)
    @Get('pending')
    @ApiOperation({ summary: 'List pending orders' })
    @ApiResponse({ status: 400, description: 'Invalid query parameter.' })
    findPending(@Query() query: FindOrdersQuery) {
        return this.ordersService.findPending(query);
    }

    // GET /api/v1/orders/slow (proves TimeoutInterceptor 408)
    @Get('slow')
    @ApiOperation({ summary: 'Simulate a slow operation that triggers a 408 timeout' })
    @ApiResponse({ status: 408, description: 'Request timed out after 5s.' })
    slowCheck() {
        return this.ordersService.slowCheck();
    }

    // GET /api/v1/orders/:id
    @Get(':id')
    @ApiOperation({ summary: 'Get a single order by ID' })
    @ApiResponse({ status: 400, description: 'Order ID must be an integer.' })
    @ApiResponse({ status: 404, description: 'Order not found.' })
    findOne(
        @Param('id', ParseIntPipe) id: number,
    ) {
        return this.ordersService.findOne(id);
    }

    // POST /api/v1/orders
    @Post()
    @HttpCode(HttpStatus.CREATED)
    @ApiOperation({ summary: 'Create a new order' })
    @ApiResponse({ status: 400, description: 'Validation failed for order payload.' })
    @ApiResponse({ status: 404, description: 'Restaurant not found.' })
    @ApiResponse({ status: 409, description: 'Order state conflict.' })
    @ApiResponse({ status: 422, description: 'Dish does not belong to restaurant.' })
    create(
        @Body() dto: CreateOrderDto,
        @Res({ passthrough: true }) res: Response,
    ) {
        const order = this.ordersService.create(dto);
        res.setHeader('Location', `/api/v1/orders/${order.id}`);
        return order;
    }

    // PATCH /api/v1/orders/:id/status
    @Patch(':id/status')
    @ApiOperation({ summary: 'Transition an order to a new status' })
    @ApiResponse({ status: 400, description: 'Invalid order ID or status.' })
    @ApiResponse({ status: 404, description: 'Order not found.' })
    @ApiResponse({ status: 409, description: 'Status transition not allowed.' })
    updateStatus(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateStatusDto,
    ) {
        return this.ordersService.updateStatus(id, dto.status);
    }

    // DELETE /api/v1/orders/:id
    @Delete(':id')
    @UseGuards(ApiKeyGuard)
    @Roles('ADMIN')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiSecurity('api-key')
    @ApiOperation({ summary: 'Delete an order (idempotent, ADMIN only)' })
    @ApiResponse({ status: 400, description: 'Order ID must be an integer.' })
    @ApiResponse({ status: 401, description: 'Missing x-api-key header.' })
    @ApiResponse({ status: 403, description: 'Invalid API key or missing ADMIN role.' })
    remove(@Param('id', ParseIntPipe) id: number): void {
        this.ordersService.remove(id);
    }
}
