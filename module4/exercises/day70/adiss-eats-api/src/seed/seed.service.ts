import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import {
  USER_REPOSITORY,
  type UserRepository,
} from '../users/user.repository';
import type { User } from '../users/user.types';
import {
  ORDER_REPOSITORY,
  type OrderRepository,
} from '../modules/orders/order.repository';
import type { Order, OrderStatus } from '../modules/orders/order.types';

const DEMO_PASSWORD_HASH =
  '$argon2id$v=19$m=65536,t=3,p=4$UUuqSAyVaQA+ERrdt3oOCw$XIq1dawpbJyCNYEUIACPIr2sjIIE7W49/BT/uCdy5Rg';

const USERS: User[] = [
  { id: 1, email: 'customer1@adisseats.et', passwordHash: DEMO_PASSWORD_HASH, roles: ['CUSTOMER'], refreshHash: null },
  { id: 2, email: 'customer2@adisseats.et', passwordHash: DEMO_PASSWORD_HASH, roles: ['CUSTOMER'], refreshHash: null },
  { id: 3, email: 'owner@adisseats.et', passwordHash: DEMO_PASSWORD_HASH, roles: ['RESTAURANT_OWNER'], restaurantId: 1, refreshHash: null },
  { id: 4, email: 'courier@adisseats.et', passwordHash: DEMO_PASSWORD_HASH, roles: ['COURIER'], refreshHash: null },
  { id: 5, email: 'admin@adisseats.et', passwordHash: DEMO_PASSWORD_HASH, roles: ['ADMIN'], refreshHash: null },
];

const STATUSES: OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'DELIVERED',
  'CANCELLED',
];

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  constructor(
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
    @Inject(ORDER_REPOSITORY) private readonly orders: OrderRepository,
  ) {}

  onApplicationBootstrap(): void {
    for (const user of USERS) {
      const existing = this.users.byEmail(user.email);
      this.users.save({ ...user, id: existing?.id ?? user.id });
    }

    STATUSES.forEach((status, index) => {
      const id = index + 1;
      const order: Order = {
        id,
        customerId: index % 2 === 0 ? 1 : 2,
        restaurantId: index % 2 === 0 ? 10 : 20,
        customerName: index % 2 === 0 ? 'Abebe' : 'Hana',
        phone: index % 2 === 0 ? '0911223344' : '0922334455',
        area: index % 2 === 0 ? 'Bole' : 'Gerji',
        dishes: [{
          id,
          name: ['Doro Wot', 'Tibs', 'Kitfo', 'Shiro', 'Firfir'][index],
          priceSantim: 25000 + index * 5000,
          quantity: 1,
        }],
        status,
        totalSantim: 25000 + index * 5000,
      };
      this.orders.save(order);
    });
  }
}
