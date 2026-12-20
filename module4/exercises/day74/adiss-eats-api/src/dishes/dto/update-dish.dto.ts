import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    IsInt,
    IsOptional,
    IsString,
    Min,
    MinLength,
} from 'class-validator';

export class UpdateDishDto {
    @IsOptional()
    @IsString()
    @MinLength(1)
    @ApiPropertyOptional({ example: "Special Doro Wot" })
    name?: string;

    @IsOptional()
    @IsInt()
    @Min(1)
    @ApiPropertyOptional({ example: 28000 })
    priceSantim?: number;
}