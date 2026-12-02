import type { User } from './user.types';

export const USER_REPOSITORY = 'USER_REPOSITORY';

export interface UserRepository {
  byId(id: number): User | undefined;
  byEmail(email: string): User | undefined;
  save(user: User): void;
}

export class InMemoryUserRepository implements UserRepository {
  private readonly users = new Map<number, User>();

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
