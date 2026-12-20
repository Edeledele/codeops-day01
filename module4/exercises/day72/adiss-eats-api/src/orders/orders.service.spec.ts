
import {
  ConflictException,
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

  beforeEach(async () => {
    jest.clearAllMocks();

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
        expect(orderRepositoryMock.save).toHaveBeenCalledWith(
          expectedOrder,
        );
      } else {
        expect(() => service.updateStatus(1, to)).toThrow(
          ConflictException,
        );
        expect(orderRepositoryMock.save).not.toHaveBeenCalled();
      }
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
