import { Inject, Injectable, Logger } from '@nestjs/common';

import {
  MAILER_SERVICE,
  type MailerService,
} from '../mailer/mailer.service';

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

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private readonly processedKeys = new Set<string>();

  constructor(
    @Inject(MAILER_SERVICE)
    private readonly mailer: MailerService,

    @Inject(USER_REPOSITORY)
    private readonly users: UserRepository,

    @Inject(RESTAURANT_REPOSITORY)
    private readonly restaurants: RestaurantRepository,
  ) {}

  orderPlaced(order: Order): void {
    const idempotencyKey = `order-confirmed-${order.id}`;

    if (this.processedKeys.has(idempotencyKey)) {
      return;
    }

    // Reserve the key before starting asynchronous work.
    this.processedKeys.add(idempotencyKey);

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

    // Do not wait for email delivery during the HTTP request.
    void this.mailer.send(message).catch((error: unknown) => {
      this.logger.error(
        `Failed to send order confirmation for order ${order.id}.`,
        error instanceof Error ? error.stack : String(error),
      );
    });
  }
}
