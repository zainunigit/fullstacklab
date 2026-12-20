import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class AddToCartDto {
  @IsInt({ message: 'productId must be a whole number' })
  @Min(1)
  productId: number;

  @IsOptional()
  @IsInt({ message: 'quantity must be a whole number' })
  @Min(1)
  @Max(20)
  quantity?: number;

  @IsOptional()
  @IsInt({ message: 'size must be a whole number' })
  @Min(1)
  @Max(60)
  size?: number;
}
