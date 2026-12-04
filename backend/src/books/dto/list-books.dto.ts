import { IsOptional, IsString } from "class-validator";
import { PaginationDto } from "../../common/pagination.dto";
export class ListBooksDto extends PaginationDto {
    @IsOptional() @IsString()
    category?: string;
    @IsOptional() @IsString()
    author?: string;
}