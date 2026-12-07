import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';
export class ExportLoansDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  memberId?: number;
}
