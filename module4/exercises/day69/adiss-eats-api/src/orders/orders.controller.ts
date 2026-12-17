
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
    Req,
    Res,
    UseGuards,
} from '@nestjs/common';

import {
    ApiBearerAuth,
    ApiOperation,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';

import type { Request, Response } from 'express';

import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { FindOrdersQuery } from './dto/find-orders.query';
import { UpdateStatusDto } from './dto/update-status.dto';

import type { Area, Order } from '../modules/orders/order.types';
import type { AuthenticatedUser } from '../auth/jwt.strategy';

import { Roles } from '../common/decorators/roles.decorator';
import { ParseAreaPipe } from '../common/pipes/parse-area.pipe';

import { CheckPolicy } from './decorators/check-policy.decorator';
import { OrderPolicyGuard } from './guards/order-policy.guard';

interface RequestWithOrder extends Request {
    user?: AuthenticatedUser;
    order?: Order;
}

@ApiTags('orders')
@Controller('orders')
export class OrdersController {
    constructor(
        private readonly ordersService: OrdersService,
    ) { }

    // GET /api/v1/orders
    @Get()
    @ApiBearerAuth()
    @ApiOperation({
        summary: 'List orders visible to the authenticated user',
    })
    @ApiResponse({
        status: 400,
        description: 'Invalid query parameter or area.',
    })
    findAll(
        @Req() req: RequestWithOrder,
        @Query() query: FindOrdersQuery,
        @Query('area', ParseAreaPipe) area?: Area,
    ) {
        return this.ordersService.findAllForUser(
            {
                ...query,
                area: area ? [area] : query.area,
            },
            req.user!,
        );
    }

    // GET /api/v1/orders/pending
    @Get('pending')
    @ApiOperation({ summary: 'List pending orders' })
    @ApiResponse({
        status: 400,
        description: 'Invalid query parameter.',
    })
    findPending(@Query() query: FindOrdersQuery) {
        return this.ordersService.findPending(query);
    }

    // GET /api/v1/orders/slow
    @Get('slow')
    @ApiOperation({
        summary: 'Simulate a slow operation that triggers a 408 timeout',
    })
    @ApiResponse({
        status: 408,
        description: 'Request timed out after 5s.',
    })
    slowCheck() {
        return this.ordersService.slowCheck();
    }

    // GET /api/v1/orders/:id
    @Get(':id')
    @UseGuards(OrderPolicyGuard)
    @CheckPolicy('read')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get a single order by ID' })
    @ApiResponse({
        status: 400,
        description: 'Order ID must be an integer.',
    })
    @ApiResponse({
        status: 403,
        description: 'Forbidden by OrderPolicy.',
    })
    @ApiResponse({
        status: 404,
        description: 'Order not found.',
    })
    findOne(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: RequestWithOrder,
    ) {
        return req.order ?? this.ordersService.findOne(id);
    }

    // POST /api/v1/orders
    @Post()
    @HttpCode(HttpStatus.CREATED)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Create a new order' })
    @ApiResponse({
        status: 201,
        description: 'Order created successfully.',
    })
    @ApiResponse({
        status: 400,
        description: 'Validation failed for order payload.',
    })
    @ApiResponse({
        status: 404,
        description: 'Restaurant not found.',
    })
    @ApiResponse({
        status: 409,
        description: 'Order state conflict.',
    })
    @ApiResponse({
        status: 422,
        description: 'Dish does not belong to restaurant.',
    })
    create(
        @Body() dto: CreateOrderDto,
        @Req() req: RequestWithOrder,
        @Res({ passthrough: true }) res: Response,
    ) {
        const order = this.ordersService.create(dto, req.user!);

        res.setHeader('Location', `/api/v1/orders/${order.id}`);

        return order;
    }

    // PATCH /api/v1/orders/:id/status
    @Patch(':id/status')
    @Roles('ADMIN', 'RESTAURANT_OWNER', 'COURIER')
    @UseGuards(OrderPolicyGuard)
    @CheckPolicy('updateStatus')
    @ApiBearerAuth()
    @ApiOperation({
        summary: 'Transition an order to a new status',
    })
    @ApiResponse({
        status: 400,
        description: 'Invalid order ID or status.',
    })
    @ApiResponse({
        status: 403,
        description: 'Forbidden by role or OrderPolicy.',
    })
    @ApiResponse({
        status: 404,
        description: 'Order not found.',
    })
    @ApiResponse({
        status: 409,
        description: 'Status transition not allowed.',
    })
    updateStatus(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateStatusDto,
    ) {
        return this.ordersService.updateStatus(id, dto.status);
    }

    // DELETE /api/v1/orders/:id
    @Delete(':id')
    @Roles('ADMIN', 'CUSTOMER')
    @UseGuards(OrderPolicyGuard)
    @CheckPolicy('cancel')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiBearerAuth()
    @ApiOperation({
        summary: 'Delete/cancel an order (idempotent)',
    })
    @ApiResponse({
        status: 400,
        description: 'Order ID must be an integer.',
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized.',
    })
    @ApiResponse({
        status: 403,
        description: 'Forbidden by role or OrderPolicy.',
    })
    remove(@Param('id', ParseIntPipe) id: number): void {
        this.ordersService.remove(id);
    }
}
