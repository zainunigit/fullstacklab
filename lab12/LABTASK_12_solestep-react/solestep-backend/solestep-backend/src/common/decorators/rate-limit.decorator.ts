import { SetMetadata } from '@nestjs/common';

export const RATE_LIMIT_KEY = 'rateLimit';

export interface RateLimitOptions {
  limit: number;
  ttlSeconds: number;
}

/** Overrides the default rate limit for one route or controller. */
export const RateLimit = (limit: number, ttlSeconds = 60) =>
  SetMetadata(RATE_LIMIT_KEY, { limit, ttlSeconds } as RateLimitOptions);
