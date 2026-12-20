import 'dotenv/config';

function requiredSecret(name: string): string {
  const value = process.env[name];
  if (!value || value.length < 32) {
    throw new Error(`${name} must contain at least 32 characters.`);
  }
  return value;
}

function positiveInteger(name: string, fallback: number): number {
  const value = Number(process.env[name] ?? fallback);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive integer.`);
  }
  return value;
}

const nodeEnv = process.env.NODE_ENV ?? 'development';
if (!['development', 'test', 'production'].includes(nodeEnv)) {
  throw new Error('NODE_ENV must be development, test, or production.');
}

const logLevel = (process.env.LOG_LEVEL ?? 'info').toLowerCase();
const allowedLogLevels = ['error', 'warn', 'info', 'log', 'debug', 'verbose'];
if (!allowedLogLevels.includes(logLevel)) {
  throw new Error(`LOG_LEVEL must be one of: ${allowedLogLevels.join(', ')}`);
}

const aiProvider = process.env.AI_PROVIDER ?? 'fake';
if (!['fake', 'real'].includes(aiProvider)) {
  throw new Error('AI_PROVIDER must be fake or real.');
}

const aiMaxTokens = positiveInteger('AI_MAX_TOKENS', 300);
const corsOrigins = (
  process.env.CORS_ORIGINS ??
  'http://localhost:3000,http://localhost:5173,http://localhost:5500,http://127.0.0.1:5500'
).split(',').map((origin) => origin.trim()).filter(Boolean);

if (corsOrigins.length === 0) {
  throw new Error('CORS_ORIGINS must contain at least one origin.');
}

export const config = Object.freeze({
  nodeEnv,
  port: positiveInteger('PORT', 3000),
  corsOrigins,
  jwtSecret: requiredSecret('JWT_SECRET'),
  jwtRefreshSecret: requiredSecret('JWT_REFRESH_SECRET'),
  redisHost: process.env.REDIS_HOST ?? '127.0.0.1',
  redisPort: positiveInteger('REDIS_PORT', 6379),
  logLevel,
  appUrl: process.env.APP_URL ?? 'http://localhost:3000',
  aiProvider,
  aiApiKey: process.env.AI_API_KEY ?? '',
  aiApiUrl: process.env.AI_API_URL ?? '',
  aiModel: process.env.AI_MODEL ?? '',
  aiMaxTokens: Math.min(aiMaxTokens, 300),
});

if (
  config.aiProvider === 'real' &&
  (!config.aiApiKey || !config.aiApiUrl || !config.aiModel)
) {
  throw new Error('Real AI requires AI_API_KEY, AI_API_URL, and AI_MODEL.');
}

export type AppConfig = typeof config;
