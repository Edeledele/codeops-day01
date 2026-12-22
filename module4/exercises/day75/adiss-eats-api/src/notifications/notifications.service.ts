
import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { OnEvent } from '@nestjs/event-emitter';
import { Queue } from 'bullmq';

import {
  USER_REPOSITORY,
  type UserRepository,
} from '../users/user.repository';

import {
  RESTAURANT_REPOSITORY,
  type RestaurantRepository,
} from '../modules/restaurants/restaurant.repository';

import type { Order } from '../modules/orders/order.types';
import { renderOrderConfirmed } from './templates/order-confirmed.template';
import { formatEtb } from '../common/format-etb';
import { getRequestId } from '../common/context/request-context';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @Inject(USER_REPOSITORY)
    private readonly users: UserRepository,

    @Inject(RESTAURANT_REPOSITORY)
    private readonly restaurants: RestaurantRepository,

    @InjectQueue('notifications')
    private readonly queue: Queue,
  ) {}

  orderPlaced(order: Order): void {
    const idempotencyKey = `order-confirmed-${order.id}`;

    const customer = order.customerId
      ? this.users.byId(order.customerId)
      : undefined;

    const restaurant = order.restaurantId
      ? this.restaurants.byId(order.restaurantId)
      : undefined;

    if (!customer || !restaurant) {
      this.logger.warn(
        `Cannot notify for order ${order.id}: customer or restaurant not found.`,
      );
      return;
    }

    const template = renderOrderConfirmed({
      customerName: order.customerName,
      restaurantName: restaurant.name,
      orderId: order.id,
      totalSantim: order.totalSantim,
    });

    const message = {
      to: customer.email,
      subject: `Order confirmed at ${restaurant.name} - ${formatEtb(order.totalSantim)}`,
      html: template.html,
      text: template.text,
      idempotencyKey,
    };

    void this.queue
      .add(
        'order-confirmation',
        {
          kind: 'email',
          message,
          idempotencyKey,
          requestId: getRequestId(),
        },
        {
          jobId: idempotencyKey,
          attempts: 5,
          backoff: {
            type: 'exponential',
            delay: 1000,
          },
          removeOnComplete: false,
          removeOnFail: false,
        },
      )
      .catch((error: unknown) => {
        this.logger.error(
          `Could not queue confirmation for order ${order.id}`,
          error instanceof Error ? error.stack : String(error),
        );
      });
  }

  @OnEvent('order.updated')
  orderUpdated(order: Order): void {
    const idempotencyKey = `order-status-${order.id}-${order.status}`;

    void this.queue
      .add(
        'order-status-updated',
        {
          kind: 'order-status',
          orderId: order.id,
          status: order.status,
          idempotencyKey,
        },
        {
          jobId: idempotencyKey,
          attempts: 5,
          backoff: {
            type: 'exponential',
            delay: 1000,
          },
          removeOnComplete: false,
          removeOnFail: false,
        },
      )
      .catch((error: unknown) => {
        this.logger.error(
          `Could not queue status update for order ${order.id}`,
          error instanceof Error ? error.stack : String(error),
        );
      });
  }
}
