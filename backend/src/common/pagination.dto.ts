import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { camel } from './case';
import { ValidationError } from './exceptions';
import { skip } from 'node:test';
export class PaginationDto {
    @IsOptional() @Type(() => Number) @IsInt() @Min(1)
    page = 1;
    @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100)
    pageSize = 20;
    @IsOptional() @IsString()
    sort?: string;
    @IsOptional() @IsIn(['asc', 'desc'])
    order: 'asc' | 'desc' = 'desc';
}
export const pageArgs = (p: PaginationDto) => ({ skip: (p.page - 1) * p.pageSize, take: p.pageSize });
export const pageOf = <T>(items: T[], total: number, p: PaginationDto) => ({ items, total, page: p.page, pageSize: p.pageSize });
export function sortBy<T>(p: PaginationDto, allowed: readonly string[], fallback: string): T {
    const field = camel(p.sort ?? fallback);
    if (!allowed.includes(field)) throw new ValidationError(`sort must be one of: ${allowed.join(', ')}`);
    return { [field]: p.order } as T;
}