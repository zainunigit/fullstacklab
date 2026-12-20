import { ArgumentMetadata, BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { flowLog } from '../utils/flow-logger';

/** STAGE 4 - PIPE (custom): turns a route param like "12" into the number 12, or rejects it. */
@Injectable()
export class ParseIdPipe implements PipeTransform<string, number> {
  transform(value: string, metadata: ArgumentMetadata): number {
    if (!/^\d+$/.test(String(value)) || Number(value) < 1) {
      throw new BadRequestException(`${metadata.data ?? 'id'} must be a positive whole number`);
    }
    const id = Number(value);
    flowLog('4 PIPE', `ParseIdPipe -> ${metadata.data ?? 'id'} "${value}" -> ${id}`);
    return id;
  }
}
