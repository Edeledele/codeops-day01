
import { NotificationsService } from './notifications.service';
import { MailerService } from '../mailer/mailer.service';
import { UserRepository } from '../users/user.repository';
import { RestaurantRepository } from '../modules/restaurants/restaurant.repository';
import { Order } from '../modules/orders/order.types';

describe('NotificationsService', () => {
  let service: NotificationsService;
  let mailer: { send: jest.Mock };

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

    mailer = {
      send: jest.fn().mockResolvedValue(undefined),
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
      mailer as unknown as MailerService,
      users,
      restaurants,
    );
  });

  it('should send only one notification for the same order', () => {
    service.orderPlaced(order);
    service.orderPlaced(order);

    expect(mailer.send).toHaveBeenCalledTimes(1);
    expect(mailer.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'customer@example.com',
        subject: expect.stringContaining('Yod Abyssinia'),
        idempotencyKey: 'order-confirmed-101',
      }),
    );
  });

  it('should not throw when email delivery fails', () => {
    mailer.send.mockRejectedValueOnce(
      new Error('Mail server unavailable'),
    );

    expect(() => service.orderPlaced(order)).not.toThrow();
    expect(mailer.send).toHaveBeenCalledTimes(1);
  });
});
