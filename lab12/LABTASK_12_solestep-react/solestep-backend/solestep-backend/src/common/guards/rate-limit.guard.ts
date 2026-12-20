import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RATE_LIMIT_KEY, RateLimitOptions } from '../decorators/rate-limit.decorator';
import { flowLog } from '../utils/flow-logger';

const DEFAULT_LIMIT = 120;
const DEFAULT_TTL_SECONDS = 60;

/**
 * STAGE 2a - GUARD (global, runs first)
 * Simple in-memory rate limiter per client IP. Use @RateLimit(limit, ttl) to override on a route.
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly hits = new Map<string, { count: number; resetAt: number }>();

  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const http = context.switchToHttp();
    const req = http.getRequest();
    const res = http.getResponse();

    const custom = this.reflector.getAllAndOverride<RateLimitOptions>(RATE_LIMIT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const limit = custom?.limit ?? DEFAULT_LIMIT;
    const ttlMs = (custom?.ttlSeconds ?? DEFAULT_TTL_SECONDS) * 1000;
    const bucket = custom ? `${context.getClass().name}.${context.getHandler().name}` : 'global';
    const key = `${req.ip}|${bucket}`;

    const now = Date.now();
    this.purgeExpired(now);

    let entry = this.hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + ttlMs };
      this.hits.set(key, entry);
    }
    entry.count += 1;

    res.setHeader('X-RateLimit-Limit', String(limit));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, limit - entry.count)));

    if (entry.count > limit) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader('Retry-After', String(retryAfter));
      flowLog('2 GUARD', `RateLimitGuard -> BLOCKED (${entry.count}/${limit})`);
      throw new HttpException('Too many requests, please try again later', HttpStatus.TOO_MANY_REQUESTS);
    }

    flowLog('2 GUARD', `RateLimitGuard -> ok (${entry.count}/${limit})`);
    return true;
  }

  private purgeExpired(now: number) {
    if (this.hits.size < 500) return;
    for (const [key, entry] of this.hits) {
      if (entry.resetAt <= now) this.hits.delete(key);
    }
  }
}
