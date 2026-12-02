import { Type } from 'class-transformer';
import {
    ArrayMinSize,
    IsArray,
    IsIn,
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    Min,
    MinLength,
    ValidateIf,
    ValidateNested,
} from 'class-validator';

import { AREAS, type Area } from '../../modules/orders/order.types';
import { IsSantim } from '../../common/validators/is-santim.validator';
import { IsTeleBirrNumber } from '../../common/validators/is-telebirr-number.validator';

export class OrderLineDto {
    @IsInt({ message: 'dishId must be a whole number.' })
    @Min(1, { message: 'dishId must be at least 1.' })
    dishId!: number;

    @IsInt({ message: 'quantity must be a whole number.' })
    @Min(1, { message: 'quantity must be at least 1.' })
    quantity!: number;

    @IsSantim()
    priceSantim!: number;
}

export class CreateOrderDto {
    @IsInt()
    @Min(1)
    restaurantId!: number;

    @IsString()
    @MinLength(2)
    customerName!: string;

    @IsIn(AREAS)
    area!: Area;

    @IsArray()
    @ArrayMinSize(1, { message: 'Order must contain at least one line item.' })
    @ValidateNested({ each: true })
    @Type(() => OrderLineDto)
    lines!: OrderLineDto[];

    @IsOptional()
    @IsIn(['CASH', 'TELEBIRR'])
    paymentMethod?: 'CASH' | 'TELEBIRR';

    // Cross-field rule attached to teleBirrPhone: when paymentMethod is TELEBIRR,
    // teleBirrPhone is the field the customer must provide/correct.
    @ValidateIf(
        (o: CreateOrderDto) =>
            o.paymentMethod === 'TELEBIRR' || o.teleBirrPhone !== undefined,
    )
    @IsNotEmpty({
        message: 'teleBirrPhone is required when paymentMethod is TELEBIRR.',
    })
    @IsTeleBirrNumber()
    teleBirrPhone?: string;
}
