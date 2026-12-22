import { config } from '../../config/configuration';
import { LoggerService } from '@nestjs/common';

import { getRequestId } from '../context/request-context';

const LEVEL_WEIGHT: Record<string, number> = {
  error: 0,
  warn: 1,
  info: 2,
  log: 2,
  debug: 3,
  verbose: 4,
};

const REDACTED = '[REDACTED]';

function isSensitiveKey(key: string): boolean {
  const lower = key.toLowerCase();
  return (
    lower === 'authorization' ||
    lower === 'x-api-key' ||
    lower.includes('phone')
  );
}

export function redactValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item));
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = isSensitiveKey(k) ? REDACTED : redactValue(v);
    }
    return out;
  }
  return value;
}

export class StructuredLogger implements LoggerService {
  private readonly minWeight: number;
  private readonly pretty: boolean;

  constructor() {
    const configured = config.logLevel;
    this.minWeight = LEVEL_WEIGHT[configured] ?? LEVEL_WEIGHT.info;
    this.pretty = config.nodeEnv !== 'production';
  }

  private write(
    level: 'error' | 'warn' | 'info' | 'debug' | 'verbose',
    message: unknown,
    context?: string,
    meta?: Record<string, unknown>,
  ): void {
    if (LEVEL_WEIGHT[level] > this.minWeight) {
      return;
    }

    const entry = redactValue({
      timestamp: new Date().toISOString(),
      level,
      context: context ?? 'Application',
      requestId: getRequestId() ?? null,
      message,
      ...(meta ?? {}),
    });

    const line = this.pretty
      ? JSON.stringify(entry, null, 2)
      : JSON.stringify(entry);

    if (level === 'error') {
      console.error(line);
    } else if (level === 'warn') {
      console.warn(line);
    } else {
      console.log(line);
    }
  }

  log(message: unknown, context?: string): void {
    this.write('info', message, context);
  }

  error(message: unknown, trace?: string, context?: string): void {
    this.write('error', message, context, trace ? { trace } : undefined);
  }

  warn(message: unknown, context?: string): void {
    this.write('warn', message, context);
  }

  debug(message: unknown, context?: string): void {
    this.write('debug', message, context);
  }

  verbose(message: unknown, context?: string): void {
    this.write('verbose', message, context);
  }
}
