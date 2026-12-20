
import { Injectable, OnApplicationBootstrap, Inject } from '@nestjs/common';
import { hash } from 'argon2';

import { USER_REPOSITORY } from '../users/user.repository';
import type { UserRepository } from '../users/user.repository';

import { ORDER_REPOSITORY } from '../modules/orders/order.repository';
import type { OrderRepository } from '../modules/orders/order.repository';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly users: UserRepository,
    @Inject(ORDER_REPOSITORY)
    private readonly orders: OrderRepository,
  ) { }

  async onApplicationBootstrap(): Promise<void> {
    const passwordHash = await hash('Day70-Demo-Only-ChangeMe!');

    const userFixtures = [
      {
        id: 1,
        email: 'customer1@adisseats.et',
        roles: ['CUSTOMER'],
      },
      {
        id: 2,
        email: 'customer2@adisseats.et',
        roles: ['CUSTOMER'],
      },
      {
        id: 3,
        email: 'owner@adisseats.et',
        roles: ['RESTAURANT_OWNER'],
        restaurantId: 1,
      },
      {
        id: 4,
        email: 'courier@adisseats.et',
        roles: ['COURIER'],
      },
      {
        id: 5,
        email: 'admin@adisseats.et',
        roles: ['ADMIN'],
      },
      {
        id: 6,
        email: 'owner2@adisseats.et',
        roles: ['RESTAURANT_OWNER'],
        restaurantId: 2,
      },
    ];

    for (const fixture of userFixtures) {
      const existing = await this.users.byEmail(fixture.email);
      const user = {
        ...fixture,
        id: existing?.id ?? fixture.id,
        passwordHash,
      } as unknown as Parameters<UserRepository['save']>[0];

      await this.users.save(user);
    }

    const orderFixtures = [
      { id: 7001, status: 'PENDING' },
      { id: 7002, status: 'CONFIRMED' },
      { id: 7003, status: 'PREPARING' },
      { id: 7004, status: 'DELIVERED' },
      { id: 7005, status: 'CANCELLED' },
    ];

    for (const fixture of orderFixtures) {
      const order = {
        ...fixture,
        customerId: fixture.id % 2 === 0 ? 2 : 1,
        restaurantId: 1,
        customerName: 'Day 70 Demo Customer',
        phone: '+251911000000',
        area: 'Bole',
        dishes: [],
        totalSantim: 25000,
      } as unknown as Parameters<OrderRepository['save']>[0];

      await this.orders.save(order);
    }
  }
}
