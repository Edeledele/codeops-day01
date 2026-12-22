import { config } from '../config/configuration';

export function getJwtSecret(
  name: 'JWT_SECRET' | 'JWT_REFRESH_SECRET',
): string {
  return name === 'JWT_SECRET' ? config.jwtSecret : config.jwtRefreshSecret;
}
