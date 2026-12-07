import { Type } from 'class-transformer';
import { IsIn, IsInt, IsISO8601, IsOptional, Min } from 'class-validator';
import { PaginationDto } from '../../common/pagination.dto';

export const AUDIT_ACTIONS = ['lent', 'returned', 'lost'] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

export class ListAuditDto extends PaginationDto {
  @IsOptional()
  @IsIn(AUDIT_ACTIONS)
  action?: AuditAction;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  loanId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  memberId?: number;

  // the staff member who did it
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  actorUserId?: number;

  // ISO 8601 timestamps, e.g. 2026-12-07T00:00:00+05:30
  @IsOptional()
  @IsISO8601()
  from?: string;

  @IsOptional()
  @IsISO8601()
  to?: string;
}
