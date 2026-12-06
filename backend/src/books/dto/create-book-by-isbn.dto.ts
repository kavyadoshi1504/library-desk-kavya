import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsString, Matches, Min } from 'class-validator';
export class CreateBookByIsbnDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.replace(/[-\s]/g, '') : value,
  )
  @Matches(/^(97[89])?\d{9}[\dX]$/, {
    message: 'isbn must be a valid ISBN-10 or ISBN-13',
  })
  isbn!: string;
  @IsOptional()
  @IsString()
  category?: string;
  @IsOptional()
  @IsInt()
  @Min(1)
  totalCopies?: number;
}
