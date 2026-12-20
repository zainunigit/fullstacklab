import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { requestContext } from '../utils/request-context';

/**
 * STAGE 1a - MIDDLEWARE
 * Gives every request an id (or reuses a safe X-Request-Id sent by the client),
 * returns it in the response header and opens the per-request context.
 */
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const incoming = req.headers['x-request-id'];
    const candidate = Array.isArray(incoming) ? incoming[0] : incoming;
    const requestId = candidate && /^[\w-]{1,64}$/.test(candidate) ? candidate : randomUUID().slice(0, 8);

    (req as any).requestId = requestId;
    res.setHeader('X-Request-Id', requestId);

    requestContext.run({ requestId }, () => next());
  }
}
