import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { OrdersService, TRANSITIONS } from './orders.service';
import { OrderService } from '../modules/orders/order.service';
import { ORDER_REPOSITORY } from '../modules/orders/order.repository';
import { NotificationsService } from '../notifications/notifications.service';
import type { Order, OrderStatus } from '../modules/orders/order.types';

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
});