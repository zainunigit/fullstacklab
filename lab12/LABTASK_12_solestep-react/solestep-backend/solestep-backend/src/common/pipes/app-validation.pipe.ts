import { ArgumentMetadata, ValidationPipe } from '@nestjs/common';
import { flowLog } from '../utils/flow-logger';

/**
 * STAGE 4 - PIPE (global)
 * Validates and transforms every @Body() against its DTO class (class-validator).
 *  - whitelist: strips properties that are not in the DTO
 *  - forbidNonWhitelisted: rejects the request if unknown properties are sent
 *  - transform: turns the plain JSON into an instance of the DTO class
 */
export class AppValidationPipe extends ValidationPipe {
  constructor() {
    super({ whitelist: true, forbidNonWhitelisted: true, transform: true });
  }

  async transform(value: any, metadata: ArgumentMetadata) {
    if (metadata.type === 'body' && metadata.metatype) {
      flowLog('4 PIPE', `ValidationPipe -> validating body as ${metadata.metatype.name}`);
    }
    return super.transform(value, metadata);
  }
}
