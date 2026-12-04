import { IsEmail, IsNotEmpty, IsOptional, IsString } from "class-validator";
export class CreateMemberDto {
    @IsString() @IsNotEmpty()
    name!: string;
    @IsEmail()
    email!: string;
    @IsOptional() @IsString()
    phone!: string;
}