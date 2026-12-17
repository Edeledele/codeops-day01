import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';

import type { AuthenticatedUser } from '../../auth/jwt.strategy';
import type { Order } from '../../modules/orders/order.types';
import { OrdersService } from '../orders.service';
import { OrderPolicy, type OrderPolicyAction } from '../order.policy';
import { CHECK_POLICY_KEY } from '../decorators/check-policy.decorator';

interface RequestWithOrder extends Request {
  user?: AuthenticatedUser;
  order?: Order;
}

@Injectable()
export class OrderPolicyGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly ordersService: OrdersService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const action = this.reflector.getAllAndOverride<OrderPolicyAction>(
      CHECK_POLICY_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!action) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithOrder>();
    const user = request.user;
    if (!user) {
      throw new ForbiddenException('Missing authenticated user.');
    }

    const orderId = Number(request.params.id);
    const order = this.ordersService.findOne(orderId);
    request.order = order;

    const allowed = OrderPolicy[action](user, order);
    if (!allowed) {
      throw new ForbiddenException(
        `You are not allowed to ${action} order ${orderId}.`,
      );
    }

    return true;
  }
}
