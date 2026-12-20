
import { NotificationsService } from './notifications.service';
import type { UserRepository } from '../users/user.repository';
import type { RestaurantRepository } from '../modules/restaurants/restaurant.repository';
import type { Order } from '../modules/orders/order.types';
import type { Queue } from 'bullmq';

describe('NotificationsService', () => {
  let service: NotificationsService;
  let queue: { add: jest.Mock };

  const users = {
    byId: jest.fn(),
  } as unknown as UserRepository;

  const restaurants = {
    byId: jest.fn(),
  } as unknown as RestaurantRepository;

  const order: Order = {
    id: 101,
    customerId: 1,
    restaurantId: 1,
    customerName: 'Test Customer',
    phone: '0912345678',
    area: 'Bole',
    dishes: [],
    status: 'PENDING',
    totalSantim: 15000,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    queue = {
      add: jest.fn().mockResolvedValue({ id: 'test-job' }),
    };

    users.byId = jest.fn().mockReturnValue({
      id: 1,
      email: 'customer@example.com',
      passwordHash: 'test-hash',
      roles: ['CUSTOMER'],
      refreshHash: null,
    });

    restaurants.byId = jest.fn().mockReturnValue({
      id: 1,
      name: 'Yod Abyssinia',
    });

    service = new NotificationsService(
      users,
      restaurants,
      queue as unknown as Queue,
    );
  });

  it('should enqueue an order confirmation with a unique job ID', () => {
    service.orderPlaced(order);

    expect(queue.add).toHaveBeenCalledTimes(1);

    expect(queue.add).toHaveBeenCalledWith(
      'order-confirmation',
      expect.objectContaining({
        kind: 'email',
        idempotencyKey: 'order-confirmed-101',
        message: expect.objectContaining({
          to: 'customer@example.com',
          subject: expect.stringContaining('Yod Abyssinia'),
          idempotencyKey: 'order-confirmed-101',
        }),
      }),
      expect.objectContaining({
        jobId: 'order-confirmed-101',
        attempts: 5,
      }),
    );
  });

  it('should use the same job ID for duplicate order notifications', () => {
    service.orderPlaced(order);
    service.orderPlaced(order);

    expect(queue.add).toHaveBeenCalledTimes(2);

    expect(queue.add.mock.calls[0][2]).toEqual(
      expect.objectContaining({
        jobId: 'order-confirmed-101',
      }),
    );

    expect(queue.add.mock.calls[1][2]).toEqual(
      expect.objectContaining({
        jobId: 'order-confirmed-101',
      }),
    );
  });

  it('should not enqueue when the customer or restaurant is missing', () => {
    users.byId = jest.fn().mockReturnValue(undefined);

    service.orderPlaced(order);

    expect(queue.add).not.toHaveBeenCalled();
  });

  it('should handle queue errors without throwing synchronously', async () => {
    queue.add.mockRejectedValueOnce(
      new Error('Redis unavailable'),
    );

    expect(() => service.orderPlaced(order)).not.toThrow();

    await new Promise((resolve) => setImmediate(resolve));
  });

  it('should enqueue an order status update with an idempotent job ID', () => {
    const updatedOrder: Order = {
      ...order,
      status: 'PREPARING',
    };

    service.orderUpdated(updatedOrder);

    expect(queue.add).toHaveBeenCalledTimes(1);
    expect(queue.add).toHaveBeenCalledWith(
      'order-status-updated',
      {
        kind: 'order-status',
        orderId: 101,
        status: 'PREPARING',
        idempotencyKey: 'order-status-101-PREPARING',
      },
      expect.objectContaining({
        jobId: 'order-status-101-PREPARING',
        attempts: 5,
      }),
    );
  });

  it('should use different job IDs for different status changes', () => {
    service.orderUpdated({
      ...order,
      status: 'PREPARING',
    });

    service.orderUpdated({
      ...order,
      status: 'DELIVERED',
    });

    expect(queue.add).toHaveBeenCalledTimes(2);
    expect(queue.add.mock.calls[0][2]).toEqual(
      expect.objectContaining({
        jobId: 'order-status-101-PREPARING',
      }),
    );
    expect(queue.add.mock.calls[1][2]).toEqual(
      expect.objectContaining({
        jobId: 'order-status-101-DELIVERED',
      }),
    );
  });
});
