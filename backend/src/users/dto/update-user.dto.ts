import { IsIn } from 'class-validator';
import { STAFF_ROLES, StaffRole } from './create-user.dto';
export class UpdateUserDto {
  @IsIn(STAFF_ROLES)
  role!: StaffRole;
}
