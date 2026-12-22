
import { OrderPolicy } from './order.policy';
import type { AuthenticatedUser } from '../auth/jwt.strategy';
import type { Order } from '../modules/orders/order.types';

describe('OrderPolicy', () => {
  const order = {
    id: 1,
    customerId: 10,
    restaurantId: 1,
    customerName: 'Test Customer',
    phone: '0912345678',
    area: 'Bole',
    dishes: [],
    status: 'PENDING',
    totalSantim: 10000,
  } as Order;

  const admin = {
    userId: 99,
    roles: ['ADMIN'],
  } as AuthenticatedUser;

  const customer = {
    userId: 10,
    roles: ['CUSTOMER'],
  } as AuthenticatedUser;

  const anotherCustomer = {
    userId: 11,
    roles: ['CUSTOMER'],
  } as AuthenticatedUser;

  const owner = {
    userId: 20,
    roles: ['RESTAURANT_OWNER'],
    restaurantId: 1,
  } as AuthenticatedUser;

  const anotherOwner = {
    userId: 21,
    roles: ['RESTAURANT_OWNER'],
    restaurantId: 2,
  } as AuthenticatedUser;

  const courier = {
    userId: 30,
    roles: ['COURIER'],
  } as AuthenticatedUser;

  describe('readPending', () => {
    it('allows an admin to read pending orders', () => {
      expect(OrderPolicy.readPending(admin, order)).toBe(true);
    });

    it('allows an owner to read pending orders for their restaurant', () => {
      expect(OrderPolicy.readPending(owner, order)).toBe(true);
    });

    it('denies an owner access to another restaurant pending orders', () => {
      expect(OrderPolicy.readPending(anotherOwner, order)).toBe(false);
    });

    it('denies customers access to pending order listings', () => {
      expect(OrderPolicy.readPending(customer, order)).toBe(false);
    });

    it('denies couriers access to pending order listings', () => {
      expect(OrderPolicy.readPending(courier, order)).toBe(false);
    });
  });

  describe('canReadRestaurantOrders', () => {
    it('allows admins to read any restaurant orders', () => {
      expect(OrderPolicy.canReadRestaurantOrders(admin, 2)).toBe(true);
    });

    it('allows an owner to read their own restaurant orders', () => {
      expect(OrderPolicy.canReadRestaurantOrders(owner, 1)).toBe(true);
    });

    it('denies an owner access to another restaurant orders', () => {
      expect(OrderPolicy.canReadRestaurantOrders(owner, 2)).toBe(false);
    });

    it('denies customers access to restaurant order listings', () => {
      expect(OrderPolicy.canReadRestaurantOrders(customer, 1)).toBe(false);
    });

    it('denies couriers access to restaurant order listings', () => {
      expect(OrderPolicy.canReadRestaurantOrders(courier, 1)).toBe(false);
    });
  });

  describe('read', () => {
    it('allows admins to read any order', () => {
      expect(OrderPolicy.read(admin, order)).toBe(true);
    });

    it('allows customers to read their own orders', () => {
      expect(OrderPolicy.read(customer, order)).toBe(true);
    });

    it('denies customers access to another customer orders', () => {
      expect(OrderPolicy.read(anotherCustomer, order)).toBe(false);
    });

    it('allows owners to read orders from their restaurant', () => {
      expect(OrderPolicy.read(owner, order)).toBe(true);
    });

    it('denies owners access to another restaurant orders', () => {
      expect(OrderPolicy.read(anotherOwner, order)).toBe(false);
    });
  });
});
