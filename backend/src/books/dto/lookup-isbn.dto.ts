import { Transform } from 'class-transformer';
import { Matches } from 'class-validator';
export class LookupIsbnDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.replace(/[-\s]/g, '') : value,
  )
  @Matches(/^(97[89])?\d{9}[\dX]$/, {
    message: 'isbn must be a valid ISBN-10 or ISBN-13',
  })
  isbn!: string;
}
