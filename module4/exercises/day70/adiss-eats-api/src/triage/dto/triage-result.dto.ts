import { IsIn, IsNumber, IsString, Max, Min } from 'class-validator';

export class TriageResultDto {
  @IsIn(['BILLING', 'DELIVERY', 'REFUND', 'ACCOUNT', 'TECHNICAL', 'GENERAL'])
  category!: string;

  @IsIn(['LOW', 'NORMAL', 'HIGH', 'URGENT'])
  priority!: string;

  @IsNumber()
  @Min(0)
  @Max(1)
  confidence!: number;

  @IsString()
  reason!: string;
}
