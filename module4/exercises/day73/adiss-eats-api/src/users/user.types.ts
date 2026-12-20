export const ROLES = [
  'CUSTOMER',
  'RESTAURANT_OWNER',
  'COURIER',
  'ADMIN',
] as const;
export type Role = (typeof ROLES)[number];

export interface User {
  id: number;
  email: string;
  passwordHash: string;
  roles: Role[];
  restaurantId?: number;
  refreshHash: string | null;
}

export type PublicUser = Omit<User, 'passwordHash' | 'refreshHash'>;
