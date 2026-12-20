import { Logger } from '@nestjs/common';
import { getRequestId } from './request-context';

const logger = new Logger('RequestFlow');
const ENABLED = process.env.FLOW_LOG !== 'false';

/**
 * Prints one line per stage of the NestJS request lifecycle, e.g.
 *   [a1b2c3d4] 2 GUARD                JwtAuthGuard -> ok (user #2, customer)
 * Set FLOW_LOG=false to silence it.
 */
export function flowLog(stage: string, message: string, requestId: string | undefined = getRequestId()) {
  if (!ENABLED) return;
  logger.log(`[${requestId ?? '--------'}] ${stage.padEnd(24)} ${message}`);
}
