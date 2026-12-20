import { Transform } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class UpdateReviewDto {
  @IsOptional()
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'customerName should not be empty' })
  @MaxLength(80)
  customerName?: string;

  @IsOptional()
  @IsInt({ message: 'rating must be a whole number between 1 and 5' })
  @Min(1)
  @Max(5)
  rating?: number;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'comment should not be empty' })
  @MaxLength(500)
  comment?: string;
}
