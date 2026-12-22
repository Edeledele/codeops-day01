import type { AuthenticatedUser } from '../auth/jwt.strategy';
import type { Order } from '../modules/orders/order.types';

export type OrderPolicyAction = 'read' | 'cancel' | 'updateStatus';

export class OrderPolicy {
  private static isStaff(user: AuthenticatedUser): boolean {
    return user.roles.includes('ADMIN');
  }

  static read(user: AuthenticatedUser, order: Order): boolean {
    if (this.isStaff(user)) {
      return true;
    }
    if (user.roles.includes('CUSTOMER') && order.customerId === user.userId) {
      return true;
    }
    if (
      user.roles.includes('RESTAURANT_OWNER') &&
      user.restaurantId !== undefined &&
      order.restaurantId === user.restaurantId
    ) {
      return true;
    }
    if (
      user.roles.includes('COURIER') &&
      (order.status === 'PREPARING' || order.status === 'DELIVERED')
    ) {
      return true;
    }
    return false;
  }

  static cancel(user: AuthenticatedUser, order: Order): boolean {
    if (this.isStaff(user)) {
      return true;
    }
    if (
      user.roles.includes('CUSTOMER') &&
      order.customerId === user.userId &&
      order.status === 'PENDING'
    ) {
      return true;
    }
    return false;
  }

  static updateStatus(user: AuthenticatedUser, order: Order): boolean {
    if (this.isStaff(user)) {
      return true;
    }
    if (
      user.roles.includes('RESTAURANT_OWNER') &&
      user.restaurantId !== undefined &&
      order.restaurantId === user.restaurantId
    ) {
      return true;
    }
    if (user.roles.includes('COURIER') && order.status === 'PREPARING') {
      return true;
    }
    return false;
  }
}
