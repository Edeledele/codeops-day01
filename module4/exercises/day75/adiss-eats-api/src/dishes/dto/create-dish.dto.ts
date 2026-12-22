import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsInt,
    IsString,
    Min,
    MinLength,
} from 'class-validator';

export class CreateDishDto {
    @IsString()
    @MinLength(1)
    @ApiProperty({ example: "Traditional Ethiopian Doro Wot" })
    name!: string;

    @IsInt()
    @Min(1)
    @ApiProperty({ example: 25000 })
    priceSantim!: number;

    @IsInt()
    @Min(1)
    @ApiProperty({ example: 1 })
    restaurantId!: number;
}
