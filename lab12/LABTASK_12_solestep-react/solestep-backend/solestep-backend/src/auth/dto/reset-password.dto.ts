import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({}, { message: 'email must be a valid email address' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: 'token should not be empty' })
  token: string;

  @IsString()
  @MinLength(6, { message: 'newPassword must be at least 6 characters long' })
  @MaxLength(72)
  newPassword: string;
}
