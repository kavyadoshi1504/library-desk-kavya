import { Type } from "class-transformer";
import { LoanStatus } from "@prisma/client";
import { IsEnum, IsInt, IsOptional } from "class-validator";
import { PaginationDto } from "../../common/pagination.dto";
export class ListLoansDto extends PaginationDto {
    @IsOptional() @IsEnum(LoanStatus)
    status?: LoanStatus;
    @IsOptional() @Type(() => Number) @IsInt()
    memberId?: number;
}