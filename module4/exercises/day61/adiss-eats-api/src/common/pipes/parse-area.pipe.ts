import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
  PipeTransform,
} from '@nestjs/common';

import { AREAS, type Area } from '../../modules/orders/order.types';

@Injectable()
export class ParseAreaPipe implements PipeTransform<string | undefined, Area | undefined> {
  transform(
    value: string | undefined,
    _metadata: ArgumentMetadata,
  ): Area | undefined {
    if (value === undefined || value === '') {
      return undefined;
    }

    const normalized = value.trim().toLowerCase();
    const matched = AREAS.find((area) => area.toLowerCase() === normalized);

    if (!matched) {
      throw new BadRequestException(
        `Invalid area "${value}". Allowed areas: ${AREAS.join(', ')}.`,
      );
    }

    return matched;
  }
}
