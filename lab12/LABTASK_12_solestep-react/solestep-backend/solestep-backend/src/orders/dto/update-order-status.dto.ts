import { IsIn } from 'class-validator';
import { ORDER_STATUSES } from '../../common/constants/app.constants';

export class UpdateOrderStatusDto {
  @IsIn(ORDER_STATUSES as unknown as string[], {
    message: `status must be one of: ${ORDER_STATUSES.join(', ')}`,
  })
  status: string;
}
