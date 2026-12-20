import { Transform } from 'class-transformer';
import { IsEmail, IsIn, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { PAYMENT_METHODS } from '../../common/constants/app.constants';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateOrderDto {
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'firstName should not be empty' })
  @MaxLength(50)
  firstName: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'lastName should not be empty' })
  @MaxLength(50)
  lastName: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({}, { message: 'email must be a valid email address' })
  email: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'address should not be empty' })
  @MaxLength(200)
  address: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'city should not be empty' })
  @MaxLength(80)
  city: string;

  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'postalCode should not be empty' })
  @MaxLength(20)
  postalCode: string;

  @IsIn(PAYMENT_METHODS as unknown as string[], {
    message: `paymentMethod must be one of: ${PAYMENT_METHODS.join(', ')}`,
  })
  paymentMethod: string;
}
