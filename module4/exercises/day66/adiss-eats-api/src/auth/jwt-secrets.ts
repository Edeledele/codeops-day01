export function getJwtSecret(name: 'JWT_SECRET' | 'JWT_REFRESH_SECRET'): string {
  const secret = process.env[name];

  if (!secret || secret.length < 32) {
    throw new Error(
      `${name} must be configured and contain at least 32 characters.`,
    );
  }

  return secret;
}