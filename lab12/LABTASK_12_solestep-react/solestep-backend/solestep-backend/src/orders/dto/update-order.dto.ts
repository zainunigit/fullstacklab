import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

/** Shipping details that may be corrected while an order is still Pending. */
export class UpdateOrderDto {
  @IsOptional() @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(50)
  firstName?: string;

  @IsOptional() @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(50)
  lastName?: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({}, { message: 'email must be a valid email address' })
  email?: string;

  @IsOptional() @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(200)
  address?: string;

  @IsOptional() @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(80)
  city?: string;

  @IsOptional() @Transform(trim) @IsString() @IsNotEmpty() @MaxLength(20)
  postalCode?: string;
}
