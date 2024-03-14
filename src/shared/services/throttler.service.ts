import { Inject, Injectable } from '@nestjs/common';
import { ThrottlerStorageRedisService } from 'nestjs-throttler-storage-redis';
import { RedisClient } from '../redis/redis.provider';

@Injectable()
export class ThrottlerService extends ThrottlerStorageRedisService {
  constructor(
    @Inject('REDIS_CLIENT')
    public readonly client: RedisClient,
  ) {
    super(client);
  }
}
