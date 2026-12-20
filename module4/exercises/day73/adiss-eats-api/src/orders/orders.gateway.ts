
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { OnEvent } from '@nestjs/event-emitter';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';

import { getJwtSecret } from '../auth/jwt-secrets';
import type {
  AuthenticatedUser,
  JwtPayload,
} from '../auth/jwt.strategy';
import type { Dish } from '../modules/dishes/dish.types';
import type { Order } from '../modules/orders/order.types';
import { OrderPolicy } from './order.policy';
import { OrdersService } from './orders.service';

@WebSocketGateway({
  namespace: '/orders',
  cors: {
    origin: [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:5500',
      'http://127.0.0.1:5500',
    ],
    credentials: true,
  },
})
export class OrdersGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(OrdersGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly ordersService: OrdersService,
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    try {
      const authToken = client.handshake.auth?.token as
        | string
        | undefined;

      const authorization = client.handshake.headers.authorization;

      const token =
        authToken ??
        (authorization?.startsWith('Bearer ')
          ? authorization.slice(7)
          : undefined);

      if (!token) {
        throw new Error('Missing token');
      }

      const payload = await this.jwtService.verifyAsync<JwtPayload>(
        token,
        {
          secret: getJwtSecret('JWT_SECRET'),
          algorithms: ['HS256'],
        },
      );

      if (
        !payload.sub ||
        !payload.email ||
        !Array.isArray(payload.roles)
      ) {
        throw new Error('Invalid token payload');
      }

      const user: AuthenticatedUser = {
        userId: payload.sub,
        email: payload.email,
        roles: payload.roles,
        restaurantId: payload.restaurantId,
      };

      client.data.user = user;

      await client.join(`user:${user.userId}`);

      if (
        user.roles.includes('RESTAURANT_OWNER') &&
        user.restaurantId !== undefined
      ) {
        await client.join(`restaurant:${user.restaurantId}`);
      }

      this.logger.log(`Connected: ${client.id}`);
    } catch {
      this.logger.warn(`Rejected client: ${client.id}`);
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket): void {
    this.logger.log(`Disconnected: ${client.id}`);
  }

  @SubscribeMessage('watchOrder')
  async watchOrder(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { orderId: number },
  ): Promise<{ success: true }> {
    try {
      const user = client.data.user as AuthenticatedUser | undefined;

      if (!user || !Number.isInteger(body?.orderId)) {
        throw new Error('Invalid request');
      }

      const order = this.ordersService.findOne(body.orderId);

      if (!OrderPolicy.can('read', user, order)) {
        throw new Error('Not authorized');
      }

      await client.join(`order:${order.id}`);

      return { success: true };
    } catch {
      throw new WsException('Unable to watch this order');
    }
  }

  @OnEvent('order.updated')
  handleOrderUpdated(order: Order): void {
    this.server
      .to(`order:${order.id}`)
      .emit('order.updated', order);

    this.logger.log(`Sent update for order ${order.id}`);
  }

  @OnEvent('dish.updated')
  handleDishUpdated(dish: Dish): void {
    this.server
      .to(`restaurant:${dish.restaurantId}`)
      .emit('dish.updated', dish);

    this.logger.log(
      `Sent dish ${dish.id} update to restaurant ${dish.restaurantId}`,
    );
  }
}
