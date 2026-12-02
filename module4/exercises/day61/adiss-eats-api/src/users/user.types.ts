export interface User {
  id: number;
  email: string;
  passwordHash: string;
  roles: string[];
  refreshHash: string | null;
}

export type PublicUser = Omit<User, 'passwordHash' | 'refreshHash'>;
