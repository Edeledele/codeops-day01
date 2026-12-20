import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  @ApiProperty({ example: "customer@example.com" })
  email!: string;

  @IsString()
  @MinLength(8)
  @ApiProperty({ example: "StrongPass123!" })
  password!: string;
}
