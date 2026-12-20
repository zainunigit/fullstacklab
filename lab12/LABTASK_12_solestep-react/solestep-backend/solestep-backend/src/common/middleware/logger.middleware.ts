import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { flowLog } from '../utils/flow-logger';

/**
 * STAGE 1b - MIDDLEWARE
 * Logs the incoming request and, once the response is sent, its final status and total time.
 */
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const startedAt = Date.now();
    const requestId = (req as any).requestId;

    flowLog('1 MIDDLEWARE', `${req.method} ${req.originalUrl} (ip ${req.ip})`);

    res.on('finish', () => {
      this.logger.log(
        `[${requestId}] ${req.method} ${req.originalUrl} -> ${res.statusCode} in ${Date.now() - startedAt}ms`,
      );
    });

    next();
  }
}
