import { IsEmail, IsIn, IsString, MinLength } from 'class-validator';
export const STAFF_ROLES = ['admin', 'librarian'] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];
export class CreateUserDto {
  @IsEmail()
  email!: string;
  @IsString()
  @MinLength(10)
  password!: string;
  @IsIn(STAFF_ROLES)
  role!: StaffRole;
}
