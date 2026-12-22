import type { AuthenticatedUser } from '../auth/jwt.strategy';
import type { Order } from '../modules/orders/order.types';

export type OrderPolicyAction = 'read' | 'cancel' | 'updateStatus';

export class OrderPolicy {
  static can(
    action: OrderPolicyAction,
    user: AuthenticatedUser,
    order: Order,
  ): boolean {
    switch (action) {
      case 'read':
        return this.read(user, order);
      case 'cancel':
        return this.cancel(user, order);
      case 'updateStatus':
        return this.updateStatus(user, order);
    }
  }

  static read(user: AuthenticatedUser, order: Order): boolean {
    if (user.roles.includes('ADMIN')) return true;

    if (
      user.roles.includes('CUSTOMER') &&
      order.customerId === user.userId
    ) {
      return true;
    }

    if (
      user.roles.includes('RESTAURANT_OWNER') &&
      user.restaurantId === order.restaurantId
    ) {
      return true;
    }

    if (user.roles.includes('COURIER')) {
      return order.status === 'PREPARING' || order.status === 'DELIVERED';
    }

    return false;
  }

  static readPending(user: AuthenticatedUser, order: Order): boolean {
    if (user.roles.includes('ADMIN')) return true;

    return (
      user.roles.includes('RESTAURANT_OWNER') &&
      user.restaurantId === order.restaurantId
    );
  }

  static canReadRestaurantOrders(
    user: AuthenticatedUser,
    restaurantId: number,
  ): boolean {
    if (user.roles.includes('ADMIN')) return true;

    return (
      user.roles.includes('RESTAURANT_OWNER') &&
      user.restaurantId === restaurantId
    );
  }

  static cancel(user: AuthenticatedUser, order: Order): boolean {
    if (user.roles.includes('ADMIN')) return true;

    return (
      user.roles.includes('CUSTOMER') &&
      order.customerId === user.userId &&
      order.status === 'PENDING'
    );
  }

  static updateStatus(user: AuthenticatedUser, order: Order): boolean {
    if (user.roles.includes('ADMIN')) return true;

    if (
      user.roles.includes('RESTAURANT_OWNER') &&
      user.restaurantId === order.restaurantId
    ) {
      return true;
    }

    return (
      user.roles.includes('COURIER') &&
      order.status === 'PREPARING'
    );
  }
}