import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { ThrottlerService } from '@/modules/shared/throttler/throttler.service';
import { RateLimitOptions } from '../decorators/rateLimit';

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private throttler: ThrottlerService,
  ) { }

  private getIpFromRequest(request: Request): string {
    return request.ip?.match(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/)?.[0] || '';
  }

  async canActivate(context: ExecutionContext) {
    const ctxType = context.getType();
    if (ctxType !== 'http') {
      return true;
    }
    const request = context.switchToHttp().getRequest();
    const rateLimitConfig = this.reflector.get<RateLimitOptions>('rateLimitOptions', context.getHandler());
    const reqMethod = request.method;
    const reqPath = request.path;

    const { keyPrefix = '', limit, ttl, msg = 'Request too frequent' } = rateLimitConfig;
    const ip = this.getIpFromRequest(request);
    const prefix = typeof keyPrefix === 'function' ? keyPrefix(request.body) : keyPrefix;
    const key = `${prefix ? `${prefix}:` : ''}${request.headers['x-real-ip'] || ip}:${reqMethod}:${reqPath}`;
    const res = await this.throttler.increment(key, ttl, limit);
    if (!res) {
      throw new HttpException(msg, HttpStatus.TOO_MANY_REQUESTS);
    }
    return true;
  }
}
