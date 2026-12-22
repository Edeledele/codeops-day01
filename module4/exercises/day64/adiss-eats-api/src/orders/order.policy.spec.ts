import { OrderPolicy } from './order.policy';
import type { AuthenticatedUser } from '../auth/jwt.strategy';
import type { Order } from '../modules/orders/order.types';

describe('OrderPolicy', () => {
  const orderForCustomer1: Order = {
    id: 1,
    customerId: 1,
    restaurantId: 10,
    customerName: 'Abebe',
    phone: '0911223344',
    area: 'Bole',
    dishes: [],
    status: 'PENDING',
    totalSantim: 45000,
  };

  const preparingOrder: Order = {
    ...orderForCustomer1,
    id: 2,
    status: 'PREPARING',
  };

  const customer1: AuthenticatedUser = {
    userId: 1,
    email: 'customer1@adisseats.et',
    roles: ['CUSTOMER'],
  };

  const customer2: AuthenticatedUser = {
    userId: 2,
    email: 'customer2@adisseats.et',
    roles: ['CUSTOMER'],
  };

  const otherOwner: AuthenticatedUser = {
    userId: 3,
    email: 'owner2@adisseats.et',
    roles: ['RESTAURANT_OWNER'],
    restaurantId: 99,
  };

  const courier: AuthenticatedUser = {
    userId: 4,
    email: 'courier@adisseats.et',
    roles: ['COURIER'],
  };

  const admin: AuthenticatedUser = {
    userId: 5,
    email: 'admin@adisseats.et',
    roles: ['ADMIN'],
  };

  it('refuses a customer reading another customer’s order', () => {
    expect(OrderPolicy.read(customer2, orderForCustomer1)).toBe(false);
  });

  it('refuses a customer cancelling an order that is already PREPARING', () => {
    expect(OrderPolicy.cancel(customer1, preparingOrder)).toBe(false);
  });

  it('refuses a restaurant owner updating status for another restaurant’s order', () => {
    expect(OrderPolicy.updateStatus(otherOwner, orderForCustomer1)).toBe(false);
  });

  it('refuses a courier cancelling an order', () => {
    expect(OrderPolicy.cancel(courier, preparingOrder)).toBe(false);
  });

  it('allows a customer to read their own order', () => {
    expect(OrderPolicy.read(customer1, orderForCustomer1)).toBe(true);
  });

  it('allows ADMIN staff bypass to cancel any order', () => {
    expect(OrderPolicy.cancel(admin, preparingOrder)).toBe(true);
  });
});
