import { SetMetadata } from '@nestjs/common';

import type { OrderPolicyAction } from '../order.policy';

export const CHECK_POLICY_KEY = 'checkPolicy';
export const CheckPolicy = (action: OrderPolicyAction) =>
  SetMetadata(CHECK_POLICY_KEY, action);
