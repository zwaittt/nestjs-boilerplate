import { SetMetadata, UseGuards, applyDecorators } from '@nestjs/common';
import { RateLimitGuard } from '@/guards/ratelimit.guard';

export interface RateLimitOptions<T = any> {
  keyPrefix?: string | ((payload: T) => string);
  limit: number;
  /**
   * Time to live in milliseconds
   */
  ttl: number;
  msg?: string;
}

export const RateLimit = function (options: RateLimitOptions) {
  return applyDecorators(SetMetadata('rateLimitOptions', options), UseGuards(RateLimitGuard));
};
