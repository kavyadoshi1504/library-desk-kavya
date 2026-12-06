import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
export class UpdateSettingsDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  value!: string;
}
