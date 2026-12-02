import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const rawKey = request.headers['x-api-key'];
    const apiKey = Array.isArray(rawKey) ? rawKey[0] : rawKey;

    if (!apiKey) {
      throw new UnauthorizedException('Missing x-api-key header.');
    }

    const expectedKey = process.env.API_KEY ?? 'dev-secret-key';
    if (apiKey !== expectedKey) {
      throw new ForbiddenException('Invalid API key.');
    }

    return true;
  }
}
