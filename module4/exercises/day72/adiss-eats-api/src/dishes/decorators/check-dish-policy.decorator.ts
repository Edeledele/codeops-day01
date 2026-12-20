import { SetMetadata } from '@nestjs/common';

import type { DishPolicyAction } from '../dish.policy';

export const CHECK_DISH_POLICY_KEY = 'checkDishPolicy';

export const CheckDishPolicy = (action: DishPolicyAction) =>
    SetMetadata(CHECK_DISH_POLICY_KEY, action);