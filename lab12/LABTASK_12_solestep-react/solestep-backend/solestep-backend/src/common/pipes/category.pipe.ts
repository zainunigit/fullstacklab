import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { PRODUCT_CATEGORIES } from '../constants/app.constants';
import { flowLog } from '../utils/flow-logger';

/**
 * STAGE 4 - PIPE (custom): accepts "running", "RUNNING"... and returns the canonical
 * category name ("Running"); unknown categories are rejected with 400.
 */
@Injectable()
export class CategoryPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    const match = PRODUCT_CATEGORIES.find((category) => category.toLowerCase() === String(value).trim().toLowerCase());
    if (!match) {
      throw new BadRequestException(`Unknown category "${value}". Allowed: ${PRODUCT_CATEGORIES.join(', ')}`);
    }
    flowLog('4 PIPE', `CategoryPipe -> "${value}" -> "${match}"`);
    return match;
  }
}
