
import {
  ConflictException,
  ForbiddenException,
  Injectable,
  Inject,
  Logger,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';

import { EventEmitter2 } from '@nestjs/event-emitter';
import { OrderService } from '../modules/orders/order.service';

import {
  ORDER_REPOSITORY,
  type OrderRepository,
} from '../modules/orders/order.repository';

import {
  DISH_REPOSITORY,
  type DishRepository,
} from '../modules/dishes/dish.repository';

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

export const TRANSITIONS: Readonly<
  Record<OrderStatus, readonly OrderStatus[]>
> = {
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

    @Inject(DISH_REPOSITORY)
    private readonly dishRepository: DishRepository,

    private readonly notifications: NotificationsService,

    private readonly eventEmitter: EventEmitter2,
  ) {}

  private paginate(
    orders: Order[],
    query: FindOrdersQuery,
  ): Page<Partial<Order>> {
    const filtered = orders.filter((order) => {
      if (query.status?.length && !query.status.includes(order.status)) {
        return false;
      }

      if (query.area?.length && !query.area.includes(order.area)) {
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

  findPendingForUser(
    query: FindOrdersQuery,
    user: AuthenticatedUser,
  ): Page<Partial<Order>> {
    const visible = this.repository
      .all()
      .filter(
        (order) =>
          order.status === 'PENDING' &&
          OrderPolicy.readPending(user, order),
      );

    return this.paginate(visible, {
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

  findByRestaurantForUser(
    restaurantId: number,
    query: FindOrdersQuery,
    user: AuthenticatedUser,
  ): Page<Partial<Order>> {
    if (!OrderPolicy.canReadRestaurantOrders(user, restaurantId)) {
      throw new ForbiddenException(
        'You are not allowed to view orders for this restaurant.',
      );
    }

    return this.findByRestaurant(restaurantId, query);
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
    if (dto.restaurantId <= 0) {
      throw new NotFoundException(
        `Restaurant with ID ${dto.restaurantId} was not found.`,
      );
    }

    if (dto.lines.length === 0) {
      throw new ConflictException('Cannot create an empty order.');
    }

    const orderDishes = dto.lines.map((line) => {
      const dish = this.dishRepository.byId(line.dishId);

      if (!dish) {
        throw new NotFoundException(
          `Dish with ID ${line.dishId} was not found.`,
        );
      }

      if (dish.restaurantId !== dto.restaurantId) {
        throw new UnprocessableEntityException(
          `Dish ${line.dishId} does not belong to restaurant ${dto.restaurantId}.`,
        );
      }

      return {
        id: dish.id,
        name: dish.name,
        priceSantim: dish.priceSantim,
        quantity: line.quantity,
      };
    });

    const totalSantim = orderDishes.reduce(
      (sum, dish) => sum + dish.priceSantim * dish.quantity,
      0,
    );

    const order: Order = {
      id: Date.now(),
      customerId: user.userId,
      restaurantId: dto.restaurantId,
      customerName: dto.customerName,
      phone: dto.teleBirrPhone ?? '',
      area: dto.area,
      dishes: orderDishes,
      status: 'PENDING',
      totalSantim,
    };

    this.repository.save(order);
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

    const allowed = TRANSITIONS[order.status];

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
    this.eventEmitter.emit('order.updated', updated);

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
