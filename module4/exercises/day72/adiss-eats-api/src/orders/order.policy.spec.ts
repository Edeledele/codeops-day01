
import { Test, TestingModule } from '@nestjs/testing';
import { EventEmitter2 } from '@nestjs/event-emitter';

import { OrdersService } from './orders.service';
import { OrderService } from '../modules/orders/order.service';
import { ORDER_REPOSITORY } from '../modules/orders/order.repository';
import { DISH_REPOSITORY } from '../modules/dishes/dish.repository';
import { NotificationsService } from '../notifications/notifications.service';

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
    all: jest.fn().mockReturnValue([]),
    byId: jest.fn(),
    byRestaurantId: jest.fn().mockReturnValue([]),
    save: jest.fn(),
  };

  const notificationsServiceMock = {
    orderPlaced: jest.fn(),
  };

  const eventEmitterMock = {
    emit: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        {
          provide: OrderService,
          useValue: orderServiceMock,
        },
        {
          provide: ORDER_REPOSITORY,
          useValue: orderRepositoryMock,
        },
        {
          provide: DISH_REPOSITORY,
          useValue: dishRepositoryMock,
        },
        {
          provide: NotificationsService,
          useValue: notificationsServiceMock,
        },
        {
          provide: EventEmitter2,
          useValue: eventEmitterMock,
        },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
