
import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';

import {
  USER_REPOSITORY,
  type UserRepository,
} from '../users/user.repository';
import type { PublicUser, User } from '../users/user.types';
import type { RegisterDto } from './dto/register.dto';
import type { LoginDto } from './dto/login.dto';
import type { JwtPayload } from './jwt.strategy';
import { getJwtSecret } from './jwt-secrets';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly users: UserRepository,
    private readonly jwtService: JwtService,
  ) { }

  private toPublicUser(user: User): PublicUser {
    return {
      id: user.id,
      email: user.email,
      roles: user.roles,
    };
  }

  private async issueAndStoreTokens(user: User): Promise<TokenPair> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      roles: user.roles,
      restaurantId: user.restaurantId,
    };

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: getJwtSecret('JWT_SECRET'),
      expiresIn: '15m',
      algorithm: 'HS256',
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: getJwtSecret('JWT_REFRESH_SECRET'),
      expiresIn: '7d',
      algorithm: 'HS256',
    });

    user.refreshHash = await argon2.hash(refreshToken);
    this.users.save(user);

    return { accessToken, refreshToken };
  }

  async register(dto: RegisterDto): Promise<PublicUser> {
    const existing = this.users.byEmail(dto.email);

    if (existing) {
      throw new ConflictException('Email is already registered.');
    }

    const passwordHash = await argon2.hash(dto.password);

    const user: User = {
      id: Date.now(),
      email: dto.email.trim().toLowerCase(),
      passwordHash,
      roles: ['CUSTOMER'],
      refreshHash: null,
    };

    this.users.save(user);

    return this.toPublicUser(user);
  }

  async login(dto: LoginDto): Promise<TokenPair> {
    const user = this.users.byEmail(dto.email);
    const invalidMessage = 'Invalid email or password.';

    if (!user) {
      throw new UnauthorizedException(invalidMessage);
    }

    const valid = await argon2.verify(user.passwordHash, dto.password);

    if (!valid) {
      throw new UnauthorizedException(invalidMessage);
    }

    return this.issueAndStoreTokens(user);
  }

  async refresh(refreshToken: string): Promise<TokenPair> {
    let payload: JwtPayload;

    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(
        refreshToken,
        {
          secret: getJwtSecret('JWT_REFRESH_SECRET'),
          algorithms: ['HS256'],
        },
      );
    } catch {
      throw new UnauthorizedException('Invalid refresh token.');
    }

    const user = this.users.byId(payload.sub);

    if (!user || !user.refreshHash) {
      throw new UnauthorizedException('Invalid refresh token.');
    }

    const matches = await argon2.verify(user.refreshHash, refreshToken);

    if (!matches) {
      throw new UnauthorizedException('Invalid refresh token.');
    }

    return this.issueAndStoreTokens(user);
  }

  async logout(userId: number): Promise<{ message: string }> {
    const user = this.users.byId(userId);

    if (!user) {
      throw new UnauthorizedException('User not found.');
    }

    user.refreshHash = null;
    this.users.save(user);

    return { message: 'Logged out successfully.' };
  }
}
