import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
export class CreateBookDto {
  @IsOptional()
  @IsString()
  @MaxLength(20)
  isbn?: string;
  @IsString()
  @IsNotEmpty()
  title!: string;
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  authors!: string[];
  @IsOptional()
  @IsString()
  category?: string;
  @IsOptional()
  @IsInt()
  @Min(1)
  totalCopies?: number;
}
