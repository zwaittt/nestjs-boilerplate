import { Inject, Injectable } from '@nestjs/common';
import { Cluster, Redis } from 'ioredis';
import { REDIS_CLIENT } from '@/utils/constants';
import { RedisClient } from '../redis/redis.provider';

@Injectable()
export class ThrottlerService {
  scriptSrc: string;
  redis: Redis | Cluster;

  constructor(
    @Inject(REDIS_CLIENT)
    public readonly client: RedisClient,
  ) {
    this.redis = client;
    this.scriptSrc = this.getScriptSrc();
  }

  getScriptSrc(): string {
    return `
      local ttl = tonumber(ARGV[1])
      local limit = tonumber(ARGV[2])
      local key = KEYS[1]
      local current_time = redis.call('TIME')
      local current_us = tonumber(current_time[1] * 1000000) + tonumber(current_time[2])
      local trim_time = current_us - ttl * 1000
      redis.call('ZREMRANGEBYSCORE', key, 0, trim_time)

      local totalHits = redis.call('ZCARD', key)
      if totalHits < limit then
        redis.call('ZADD', key, current_us, current_us)
        redis.call('PEXPIRE', key, ttl)
        return 1
      else
        return 0
      end      
    `;
  }

  /**
   * @param key
   * @param ttl in milliseconds
   * @param limit
   * @returns 1 if the increment is successful, 0 if the limit is reached
   */
  async increment(key: string, ttl: number, limit: number): Promise<1 | 0> {
    const result = await this.redis.call(
      'EVAL',
      this.scriptSrc,
      1,
      `${this.redis.options.keyPrefix}${key}`,
      ttl,
      limit,
    );
    return result as 0 | 1;
  }
}
