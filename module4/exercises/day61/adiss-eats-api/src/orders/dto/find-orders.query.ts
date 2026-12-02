import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

import {
  AREAS,
  ORDER_STATUSES,
  type Area,
  type OrderStatus,
} from '../../modules/orders/order.types';

const splitCsv = ({ value }: { value: unknown }) =>
  typeof value === 'string'
    ? value
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean)
    : value;

export const ALLOWED_SORT_FIELDS = [
  'id',
  '-id',
  'totalSantim',
  '-totalSantim',
  'customerName',
  '-customerName',
] as const;

export class FindOrdersQuery {
  @IsOptional()
  @Transform(splitCsv)
  @IsIn(ORDER_STATUSES, { each: true })
  status?: OrderStatus[];

  @IsOptional()
  @Transform(splitCsv)
  @IsIn(AREAS, { each: true })
  area?: Area[];

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  offset: number = 0;

  @IsOptional()
  @IsIn(ALLOWED_SORT_FIELDS)
  sort: (typeof ALLOWED_SORT_FIELDS)[number] = 'id';

  @IsOptional()
  @Transform(splitCsv)
  @IsString({ each: true })
  fields?: string[];
}
