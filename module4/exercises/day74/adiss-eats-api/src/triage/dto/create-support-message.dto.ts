import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateSupportMessageDto {
  @IsString()
  @MinLength(5)
  @MaxLength(5000)
  @ApiProperty({ example: "I need help with my order delivery." })
  message!: string;
}
