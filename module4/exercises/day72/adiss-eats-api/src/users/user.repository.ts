
import type { User } from './user.types';

export const USER_REPOSITORY = 'USER_REPOSITORY';

export interface UserRepository {
  byId(id: number): User | undefined;
  byEmail(email: string): User | undefined;
  save(user: User): void;
}

const SEED_USERS: User[] = [
  {
    id: 1,
    email: 'customer1@adisseats.et',
    passwordHash: '$argon2id$v=19$m=65536,t=3,p=4$UUuqSAyVaQA+ERrdt3oOCw$XIq1dawpbJyCNYEUIACPIr2sjIIE7W49/BT/uCdy5Rg',
    roles: ['CUSTOMER'],
    refreshHash: null,
  },
  {
    id: 2,
    email: 'customer2@adisseats.et',
    passwordHash: '$argon2id$v=19$m=65536,t=3,p=4$UUuqSAyVaQA+ERrdt3oOCw$XIq1dawpbJyCNYEUIACPIr2sjIIE7W49/BT/uCdy5Rg',
    roles: ['CUSTOMER'],
    refreshHash: null,
  },
  {
    id: 3,
    email: 'owner@adisseats.et',
    passwordHash: '$argon2id$v=19$m=65536,t=3,p=4$UUuqSAyVaQA+ERrdt3oOCw$XIq1dawpbJyCNYEUIACPIr2sjIIE7W49/BT/uCdy5Rg',
    roles: ['RESTAURANT_OWNER'],
    restaurantId: 1,
    refreshHash: null,
  },
  {
    id: 4,
    email: 'courier@adisseats.et',
    passwordHash: '$argon2id$v=19$m=65536,t=3,p=4$seeded-hash-4',
    roles: ['COURIER'],
    refreshHash: null,
  },
  {
    id: 5,
    email: 'admin@adisseats.et',
    passwordHash: '$argon2id$v=19$m=65536,t=3,p=4$seeded-hash-5',
    roles: ['ADMIN'],
    refreshHash: null,
  },
];

export class InMemoryUserRepository implements UserRepository {
  private readonly users = new Map<number, User>();

  constructor(initialUsers: User[] = SEED_USERS) {
    for (const user of initialUsers) {
      this.users.set(user.id, user);
    }
  }

  byId(id: number): User | undefined {
    return this.users.get(id);
  }

  byEmail(email: string): User | undefined {
    const normalized = email.trim().toLowerCase();

    for (const user of this.users.values()) {
      if (user.email.toLowerCase() === normalized) {
        return user;
      }
    }

    return undefined;
  }

  save(user: User): void {
    this.users.set(user.id, user);
  }
}
