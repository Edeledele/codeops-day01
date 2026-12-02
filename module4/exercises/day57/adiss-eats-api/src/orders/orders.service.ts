import {
    Injectable,
    Inject,
    NotFoundException,
} from '@nestjs/common';

import { OrderService } from '../modules/orders/order.service';

import {
    ORDER_REPOSITORY,
    type OrderRepository,
} from '../modules/orders/order.repository';

import { OrderNotFoundError } from '../modules/orders/order.errors';

import type { Order, OrderStatus, Page } from '../modules/orders/order.types';

import { CreateOrderDto } from './dto/create-order.dto';
import { FindOrdersQuery } from './dto/find-orders.query';

@Injectable()
export class OrdersService {
    constructor(
        private readonly orderService: OrderService,

        @Inject(ORDER_REPOSITORY)
        private readonly repository: OrderRepository,
    ) { }

    private paginate(orders: Order[], query: FindOrdersQuery): Page<Order> {
        const filtered = orders.filter((order) => {
            if (query.status && order.status !== query.status) {
                return false;
            }
            if (query.area && order.area !== query.area) {
                return false;
            }
            return true;
        });

        const sorted = [...filtered].sort((a, b) =>
            query.sort === 'desc' ? b.id - a.id : a.id - b.id,
        );

        const items = sorted.slice(query.offset, query.offset + query.limit);

        return {
            items,
            total: filtered.length,
            limit: query.limit,
            offset: query.offset,
        };
    }

    findAll(query: FindOrdersQuery): Page<Order> {
        return this.paginate(this.repository.all(), query);
    }

    findPending(query: FindOrdersQuery): Page<Order> {
        return this.findAll({ ...query, status: 'PENDING' });
    }

    findByRestaurant(restaurantId: number, query: FindOrdersQuery): Page<Order> {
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

    create(dto: CreateOrderDto): Order {
        const order: Order = {
            id: Date.now(),
            customerName: dto.customerName,
            phone: dto.teleBirrPhone ?? '',
            area: dto.area,
            dishes: [],
            status: 'PENDING',
            totalSantim: dto.totalSantim,
        };

        this.repository.save(order);

        return order;
    }

    updateStatus(id: number, status: OrderStatus): Order {
        const order = this.findOne(id);
        const updated: Order = { ...order, status };
        this.repository.save(updated);
        return updated;
    }

    remove(id: number): void {
        const deleted = this.repository.delete(id);
        if (!deleted) {
            throw new NotFoundException(`Order with ID ${id} was not found.`);
        }
    }
}
