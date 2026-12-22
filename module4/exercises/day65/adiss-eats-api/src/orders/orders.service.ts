
import {
    ConflictException,
    Injectable,
    Inject,
    Logger,
    NotFoundException,
    UnprocessableEntityException,
} from '@nestjs/common';

import { OrderService } from '../modules/orders/order.service';

import {
    ORDER_REPOSITORY,
    type OrderRepository,
} from '../modules/orders/order.repository';

import { NotificationsService } from '../notifications/notifications.service';
import { OrderNotFoundError } from '../modules/orders/order.errors';

import type {
    Order,
    OrderStatus,
    Page,
} from '../modules/orders/order.types';

import { CreateOrderDto } from './dto/create-order.dto';
import { FindOrdersQuery } from './dto/find-orders.query';
import type { AuthenticatedUser } from '../auth/jwt.strategy';
import { OrderPolicy } from './order.policy';

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
    PENDING: ['CONFIRMED', 'CANCELLED'],
    CONFIRMED: ['PREPARING', 'CANCELLED'],
    PREPARING: ['DELIVERED', 'CANCELLED'],
    DELIVERED: [],
    CANCELLED: [],
};

@Injectable()
export class OrdersService {
    private readonly logger = new Logger(OrdersService.name);

    constructor(
        private readonly orderService: OrderService,

        @Inject(ORDER_REPOSITORY)
        private readonly repository: OrderRepository,

        private readonly notifications: NotificationsService,
    ) { }

    private paginate(
        orders: Order[],
        query: FindOrdersQuery,
    ): Page<Partial<Order>> {
        const filtered = orders.filter((order) => {
            if (
                query.status?.length &&
                !query.status.includes(order.status)
            ) {
                return false;
            }

            if (
                query.area?.length &&
                !query.area.includes(order.area)
            ) {
                return false;
            }

            return true;
        });

        const descending = query.sort.startsWith('-');

        const sortKey = (
            descending ? query.sort.slice(1) : query.sort
        ) as keyof Order;

        const sorted = [...filtered].sort((a, b) => {
            const av = a[sortKey];
            const bv = b[sortKey];

            if (av === bv) return 0;
            if (av === undefined) return 1;
            if (bv === undefined) return -1;

            const cmp = av < bv ? -1 : 1;

            return descending ? -cmp : cmp;
        });

        const sliced = sorted.slice(
            query.offset,
            query.offset + query.limit,
        );

        const items = query.fields?.length
            ? sliced.map((order) => {
                const projected: Partial<Order> = {};

                for (const field of query.fields!) {
                    if (field in order) {
                        (projected as Record<string, unknown>)[field] =
                            order[field as keyof Order];
                    }
                }

                return projected;
            })
            : sliced;

        return {
            items,
            total: filtered.length,
            limit: query.limit,
            offset: query.offset,
        };
    }

    findAll(query: FindOrdersQuery): Page<Partial<Order>> {
        return this.paginate(this.repository.all(), query);
    }

    findAllForUser(
        query: FindOrdersQuery,
        user: AuthenticatedUser,
    ): Page<Partial<Order>> {
        const visible = this.repository
            .all()
            .filter((order) => OrderPolicy.read(user, order));

        return this.paginate(visible, query);
    }

    findPending(query: FindOrdersQuery): Page<Partial<Order>> {
        return this.findAll({
            ...query,
            status: ['PENDING'],
        });
    }

    findByRestaurant(
        restaurantId: number,
        query: FindOrdersQuery,
    ): Page<Partial<Order>> {
        const restaurantOrders = this.repository
            .all()
            .filter((order) => order.restaurantId === restaurantId);

        return this.paginate(restaurantOrders, query);
    }

    findOne(id: number): Order {
        try {
            return this.orderService.find(id);
        } catch (error: unknown) {
            if (error instanceof OrderNotFoundError) {
                throw new NotFoundException(error.message);
            }

            throw error;
        }
    }

    create(
        dto: CreateOrderDto,
        user: AuthenticatedUser,
    ): Order {
        // 1. Existence guard
        if (dto.restaurantId <= 0) {
            throw new NotFoundException(
                `Restaurant with ID ${dto.restaurantId} was not found.`,
            );
        }

        // 2. State guard
        if (dto.lines.length === 0) {
            throw new ConflictException(
                'Cannot create an empty order.',
            );
        }

        // 3. Relationship guard
        for (const line of dto.lines) {
            if (line.dishId <= 0) {
                throw new UnprocessableEntityException(
                    `Dish ${line.dishId} does not belong to restaurant ${dto.restaurantId}.`,
                );
            }
        }

        // 4. Calculate total on the server
        const totalSantim = dto.lines.reduce(
            (sum, line) =>
                sum + line.priceSantim * line.quantity,
            0,
        );

        // 5. Build order using authenticated customer ID
        const order: Order = {
            id: Date.now(),
            customerId: user.userId,
            restaurantId: dto.restaurantId,
            customerName: dto.customerName,
            phone: dto.teleBirrPhone ?? '',
            area: dto.area,
            dishes: dto.lines.map((line) => ({
                id: line.dishId,
                name: `Dish #${line.dishId}`,
                priceSantim: line.priceSantim,
                quantity: line.quantity,
            })),
            status: 'PENDING',
            totalSantim,
        };

        // 6. Save order first
        this.repository.save(order);

        // 7. Start notification without blocking the request
        this.notifications.orderPlaced(order);

        this.logger.log({
            event: 'order.created',
            orderId: order.id,
            customerId: order.customerId,
            restaurantId: order.restaurantId,
            phone: order.phone,
            totalSantim: order.totalSantim,
        });

        return order;
    }

    updateStatus(
        id: number,
        status: OrderStatus,
    ): Order {
        const order = this.findOne(id);

        const allowed = ALLOWED_TRANSITIONS[order.status];

        if (!allowed.includes(status)) {
            throw new ConflictException(
                `Cannot transition order ${id} from ${order.status} to ${status}.`,
            );
        }

        const updated: Order = {
            ...order,
            status,
        };

        this.repository.save(updated);

        return updated;
    }

    remove(id: number): void {
        this.repository.delete(id);
    }

    async slowCheck(): Promise<{ ok: true }> {
        await new Promise((resolve) => setTimeout(resolve, 6000));

        return { ok: true };
    }
}
