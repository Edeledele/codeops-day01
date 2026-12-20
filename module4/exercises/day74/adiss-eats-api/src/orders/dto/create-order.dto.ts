import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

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
import { IsTeleBirrNumber } from '../../common/validators/is-telebirr-number.validator';

export class OrderLineDto {
    @IsInt({ message: 'dishId must be a whole number.' })
    @Min(1, { message: 'dishId must be at least 1.' })
    @ApiProperty({ example: 1 })
    dishId!: number;

    @IsInt({ message: 'quantity must be a whole number.' })
    @Min(1, { message: 'quantity must be at least 1.' })
    @ApiProperty({ example: 2 })
    quantity!: number;
}

export class CreateOrderDto {
    @IsInt()
    @Min(1)
    @ApiProperty({ example: 1 })
    restaurantId!: number;

    @IsString()
    @MinLength(2)
    @ApiProperty({ example: "Abebe Kebede" })
    customerName!: string;

    @IsIn(AREAS)
    @ApiProperty({ example: "Bole", enum: AREAS })
    area!: Area;

    @IsArray()
    @ArrayMinSize(1, { message: 'Order must contain at least one line item.' })
    @ValidateNested({ each: true })
    @Type(() => OrderLineDto)
    @ApiProperty({ example: [{"dishId":1,"quantity":2}], type: [OrderLineDto] })
    lines!: OrderLineDto[];

    @IsOptional()
    @IsIn(['CASH', 'TELEBIRR'])
    @ApiPropertyOptional({ example: "TELEBIRR", enum: ["CASH","TELEBIRR"] })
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
    @ApiPropertyOptional({ example: "0911223344" })
    teleBirrPhone?: string;
}
