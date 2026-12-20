import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

import {
  ORDER_STATUSES,
  type OrderStatus,
} from '../../modules/orders/order.types';

export class UpdateStatusDto {
  @IsIn(ORDER_STATUSES)
  @ApiProperty({ example: "CONFIRMED", enum: ["PENDING","CONFIRMED","PREPARING","DELIVERED","CANCELLED"] })
  status!: OrderStatus;
}
