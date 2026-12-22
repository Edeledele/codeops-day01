
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { EventEmitter2 } from '@nestjs/event-emitter';

import { OrdersService, TRANSITIONS } from './orders.service';
import { OrderService } from '../modules/orders/order.service';
import { ORDER_REPOSITORY } from '../modules/orders/order.repository';
import { DISH_REPOSITORY } from '../modules/dishes/dish.repository';
import { NotificationsService } from '../notifications/notifications.service';

import type { Order, OrderStatus } from '../modules/orders/order.types';
import type { AuthenticatedUser } from '../auth/jwt.strategy';
import { FindOrdersQuery } from './dto/find-orders.query';

describe('OrdersService', () => {
  let service: OrdersService;

  const orderServiceMock = {
    find: jest.fn(),
    all: jest.fn(),
    feesByArea: jest.fn(),
    summarise: jest.fn(),
  };

  const orderRepositoryMock = {
    all: jest.fn().mockReturnValue([]),
    byId: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
  };

  const dishRepositoryMock = {
    all: jest.fn(),
    byId: jest.fn(),
    byRestaurantId: jest.fn(),
    save: jest.fn(),
  };

  const notificationsServiceMock = {
    orderPlaced: jest.fn(),
  };

  const eventEmitterMock = {
    emit: jest.fn(),
  };

  const statuses: OrderStatus[] = [
    'PENDING',
    'CONFIRMED',
    'PREPARING',
    'DELIVERED',
    'CANCELLED',
  ];

  const allowedTransitions: [OrderStatus, OrderStatus][] = [
    ['PENDING', 'CONFIRMED'],
    ['PENDING', 'CANCELLED'],
    ['CONFIRMED', 'PREPARING'],
    ['CONFIRMED', 'CANCELLED'],
    ['PREPARING', 'DELIVERED'],
    ['PREPARING', 'CANCELLED'],
  ];

  const orders: Order[] = [
    {
      id: 1,
      customerId: 10,
      restaurantId: 1,
      customerName: 'Customer One',
      phone: '0911111111',
      area: 'Bole',
      dishes: [],
      status: 'PENDING',
      totalSantim: 10000,
    },
    {
      id: 2,
      customerId: 20,
      restaurantId: 2,
      customerName: 'Customer Two',
      phone: '0922222222',
      area: 'Piassa',
      dishes: [],
      status: 'PENDING',
      totalSantim: 20000,
    },
    {
      id: 3,
      customerId: 10,
      restaurantId: 1,
      customerName: 'Customer One',
      phone: '0911111111',
      area: 'Bole',
      dishes: [],
      status: 'CONFIRMED',
      totalSantim: 30000,
    },
  ];

  const admin = {
    userId: 99,
    roles: ['ADMIN'],
  } as unknown as AuthenticatedUser;

  const ownerOne = {
    userId: 30,
    roles: ['RESTAURANT_OWNER'],
    restaurantId: 1,
  } as unknown as AuthenticatedUser;

  const ownerTwo = {
    userId: 31,
    roles: ['RESTAURANT_OWNER'],
    restaurantId: 2,
  } as unknown as AuthenticatedUser;

  const customer = {
    userId: 10,
    roles: ['CUSTOMER'],
  } as unknown as AuthenticatedUser;

  const courier = {
    userId: 40,
    roles: ['COURIER'],
  } as unknown as AuthenticatedUser;

  const query = (): FindOrdersQuery =>
    Object.assign(new FindOrdersQuery(), {
      limit: 20,
      offset: 0,
      sort: 'id',
    });

  beforeEach(async () => {
    jest.clearAllMocks();
    orderRepositoryMock.all.mockReturnValue([]);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: OrderService, useValue: orderServiceMock },
        { provide: ORDER_REPOSITORY, useValue: orderRepositoryMock },
        { provide: DISH_REPOSITORY, useValue: dishRepositoryMock },
        { provide: NotificationsService, useValue: notificationsServiceMock },
        { provide: EventEmitter2, useValue: eventEmitterMock },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('TRANSITIONS', () => {
    it('defines all five order statuses', () => {
      expect(Object.keys(TRANSITIONS)).toEqual(statuses);
    });

    it.each(statuses)(
      'defines transitions for source status %s',
      (status) => {
        expect(TRANSITIONS[status]).toBeDefined();
      },
    );
  });

  describe('updateStatus - all 25 status pairs', () => {
    it.each(
      statuses.flatMap((from) =>
        statuses.map((to) => [from, to] as const),
      ),
    )('%s -> %s', (from, to) => {
      const order: Order = {
        id: 1,
        customerName: 'Test Customer',
        phone: '0912345678',
        area: 'Bole',
        dishes: [],
        status: from,
        totalSantim: 10000,
      };

      orderServiceMock.find.mockReturnValue(order);

      const isAllowed = allowedTransitions.some(
        ([allowedFrom, allowedTo]) =>
          allowedFrom === from && allowedTo === to,
      );

      if (isAllowed) {
        const expectedOrder = { ...order, status: to };

        expect(service.updateStatus(1, to)).toEqual(expectedOrder);
        expect(orderRepositoryMock.save).toHaveBeenCalledWith(expectedOrder);
        expect(eventEmitterMock.emit).toHaveBeenCalledWith(
          'order.updated',
          expectedOrder,
        );
      } else {
        expect(() => service.updateStatus(1, to)).toThrow(
          ConflictException,
        );
        expect(orderRepositoryMock.save).not.toHaveBeenCalled();
        expect(eventEmitterMock.emit).not.toHaveBeenCalled();
      }
    });
  });

  describe('findPendingForUser', () => {
    beforeEach(() => {
      orderRepositoryMock.all.mockReturnValue(orders);
    });

    it('allows ADMIN to see all pending orders', () => {
      const result = service.findPendingForUser(query(), admin);

      expect(result.items.map((order) => order.id)).toEqual([1, 2]);
      expect(result.total).toBe(2);
    });

    it('allows an owner to see pending orders from their restaurant only', () => {
      const result = service.findPendingForUser(query(), ownerOne);

      expect(result.items.map((order) => order.id)).toEqual([1]);
      expect(result.total).toBe(1);
    });

    it('does not show another restaurant owner pending orders from a different restaurant', () => {
      const result = service.findPendingForUser(query(), ownerTwo);

      expect(result.items.map((order) => order.id)).toEqual([2]);
      expect(result.total).toBe(1);
    });

    it('returns no pending orders for a customer', () => {
      const result = service.findPendingForUser(query(), customer);

      expect(result.items).toEqual([]);
      expect(result.total).toBe(0);
    });

    it('returns no pending orders for a courier', () => {
      const result = service.findPendingForUser(query(), courier);

      expect(result.items).toEqual([]);
      expect(result.total).toBe(0);
    });

    it('does not include non-pending orders', () => {
      const result = service.findPendingForUser(query(), admin);

      expect(result.items.every((order) => order.status === 'PENDING')).toBe(true);
    });
  });

  describe('findByRestaurantForUser', () => {
    beforeEach(() => {
      orderRepositoryMock.all.mockReturnValue(orders);
    });

    it('allows ADMIN to read any restaurant orders', () => {
      const result = service.findByRestaurantForUser(2, query(), admin);

      expect(result.items.map((order) => order.id)).toEqual([2]);
    });

    it('allows an owner to read their own restaurant orders', () => {
      const result = service.findByRestaurantForUser(1, query(), ownerOne);

      expect(result.items.map((order) => order.id)).toEqual([1, 3]);
    });

    it('allows another owner to read their own restaurant orders', () => {
      const result = service.findByRestaurantForUser(2, query(), ownerTwo);

      expect(result.items.map((order) => order.id)).toEqual([2]);
    });

    it('rejects an owner trying to read another restaurant orders', () => {
      expect(() =>
        service.findByRestaurantForUser(2, query(), ownerOne),
      ).toThrow(ForbiddenException);
    });

    it('rejects customers', () => {
      expect(() =>
        service.findByRestaurantForUser(1, query(), customer),
      ).toThrow(ForbiddenException);
    });

    it('rejects couriers', () => {
      expect(() =>
        service.findByRestaurantForUser(1, query(), courier),
      ).toThrow(ForbiddenException);
    });
  });

  describe('create - price snapshot and restaurant validation', () => {
    const dish = {
      id: 1,
      restaurantId: 1,
      name: 'Doro Wot',
      priceSantim: 45000,
    };

    const user = {
      userId: 1,
    } as AuthenticatedUser;

    it('uses the dish repository price instead of a customer-supplied price', () => {
      dishRepositoryMock.byId.mockReturnValue(dish);

      const order = service.create(
        {
          restaurantId: 1,
          customerName: 'Test Customer',
          area: 'Bole',
          lines: [{ dishId: 1, quantity: 2 }],
        },
        user,
      );

      expect(dishRepositoryMock.byId).toHaveBeenCalledWith(1);
      expect(order.dishes).toEqual([
        {
          id: 1,
          name: 'Doro Wot',
          priceSantim: 45000,
          quantity: 2,
        },
      ]);
      expect(order.totalSantim).toBe(90000);
      expect(orderRepositoryMock.save).toHaveBeenCalledWith(order);
    });

    it('keeps the original price when the menu price changes later', () => {
      dishRepositoryMock.byId.mockReturnValue(dish);

      const order = service.create(
        {
          restaurantId: 1,
          customerName: 'Test Customer',
          area: 'Bole',
          lines: [{ dishId: 1, quantity: 1 }],
        },
        user,
      );

      dish.priceSantim = 60000;

      expect(order.dishes[0].priceSantim).toBe(45000);
      expect(order.totalSantim).toBe(45000);
    });

    it('rejects a dish that does not exist', () => {
      dishRepositoryMock.byId.mockReturnValue(undefined);

      expect(() =>
        service.create(
          {
            restaurantId: 1,
            customerName: 'Test Customer',
            area: 'Bole',
            lines: [{ dishId: 99, quantity: 1 }],
          },
          user,
        ),
      ).toThrow(NotFoundException);

      expect(orderRepositoryMock.save).not.toHaveBeenCalled();
    });

    it('rejects a dish belonging to another restaurant', () => {
      dishRepositoryMock.byId.mockReturnValue({
        id: 1,
        restaurantId: 2,
        name: 'Tibs',
        priceSantim: 48000,
      });

      expect(() =>
        service.create(
          {
            restaurantId: 1,
            customerName: 'Test Customer',
            area: 'Bole',
            lines: [{ dishId: 1, quantity: 1 }],
          },
          user,
        ),
      ).toThrow(UnprocessableEntityException);

      expect(orderRepositoryMock.save).not.toHaveBeenCalled();
    });
  });
});
