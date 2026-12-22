import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';

import type { AuthenticatedUser } from '../../auth/jwt.strategy';
import type { Dish } from '../../modules/dishes/dish.types';

import { DishesService } from '../dishes.service';
import {
    DishPolicy,
    type DishPolicyAction,
} from '../dish.policy';

import { CHECK_DISH_POLICY_KEY } from '../decorators/check-dish-policy.decorator';

interface RequestWithDish extends Request {
    user?: AuthenticatedUser;
    dish?: Dish;
}

@Injectable()
export class DishPolicyGuard implements CanActivate {
    constructor(
        private readonly reflector: Reflector,
        private readonly dishesService: DishesService,
    ) { }

    canActivate(context: ExecutionContext): boolean {
        const action =
            this.reflector.getAllAndOverride<DishPolicyAction>(
                CHECK_DISH_POLICY_KEY,
                [context.getHandler(), context.getClass()],
            );

        if (!action) {
            return true;
        }

        const request =
            context.switchToHttp().getRequest<RequestWithDish>();

        const user = request.user;

        if (!user) {
            throw new ForbiddenException('Missing authenticated user.');
        }

        const dishId = Number(request.params.id);
        const dish = this.dishesService.findOne(dishId);

        request.dish = dish;

        const allowed = DishPolicy.can(action, user, dish);

        if (!allowed) {
            throw new ForbiddenException(
                `You are not allowed to ${action} dish ${dishId}.`,
            );
        }

        return true;
    }
}