import { Inject, Injectable, OnApplicationShutdown } from '@nestjs/common';
import { PixLogger } from '@pixocial/nestjs-shared';
import { REDIS_CLIENT } from '@/utils/constants';
import { RedisClient } from './redis.provider';

@Injectable()
export class RedisService implements OnApplicationShutdown {
  public constructor(
    @Inject(REDIS_CLIENT)
    public readonly client: RedisClient,
  ) {
    client.once('connect', () => {
      PixLogger.log({
        message: 'Redis connected',
      });
    });
    client.on('reconnecting', () => {
      PixLogger.warn({
        message: 'Redis reconnecting',
      });
    });
    client.defineCommand('hsetEX', {
      numberOfKeys: 1,
      readOnly: false,
      lua: `
        redis.call('hset', KEYS[1], ARGV[1], ARGV[2])
        return redis.call('expire', KEYS[1], ARGV[3])
      `,
    });
    client.defineCommand('zaddEX', {
      numberOfKeys: 1,
      readOnly: false,
      lua: `
        redis.call('zadd', KEYS[1], ARGV[1], ARGV[2])
        return redis.call('expire', KEYS[1], ARGV[3])
      `,
    });
  }

  async set(key: string, value: string | Buffer | number, expirationSec?: number) {
    if (expirationSec) {
      return await this.client.set(key, value, 'EX', expirationSec);
    } else {
      return await this.client.set(key, value);
    }
  }

  async setNX(key: string, value: string | Buffer | number, expirationSec?: number) {
    if (expirationSec) {
      return await this.client.set(key, value, 'EX', expirationSec, 'NX');
    } else {
      return await this.client.set(key, value, 'NX');
    }
  }

  async exists(key: string) {
    return await this.client.exists(key);
  }

  async get(key: string) {
    return await this.client.get(key);
  }

  async del(key: string) {
    return await this.client.del(key);
  }

  async addSet(key: string, ...vals: (string | number | Buffer)[]) {
    return await this.client.sadd(key, vals);
  }

  async removeSet(key: string, ...vals: (string | number | Buffer)[]) {
    return await this.client.srem(key, vals);
  }

  async sisSet(key: string, val: string | number | Buffer) {
    return await this.client.sismember(key, val);
  }

  async getSet(key: string) {
    return await this.client.smembers(key);
  }

  async hset(key: string, field: string, value: string | number | Buffer) {
    return await this.client.hset(key, field, value);
  }

  async hsetEX(key: string, field: string, value: string | number | Buffer, expire: number) {
    return await this.client.hsetEX(key, field, value, expire);
  }

  async hget(key: string, field: string) {
    return await this.client.hget(key, field);
  }

  async zadd(key: string, score: number, member: string) {
    return await this.client.zadd(key, score, member);
  }

  async zrem(key: string, ...members: string[]) {
    return await this.client.zrem(key, members);
  }

  async zcount(key: string, start: number, stop: number) {
    return await this.client.zcount(key, start, stop);
  }

  async zaddEX(key: string, score: number, member: string, expire: number) {
    return await this.client.zaddEX(key, score, member, expire);
  }

  async expire(key: string, sec: number) {
    return await this.client.expire(key, sec);
  }

  async ping() {
    return await this.client.ping();
  }

  private async safelyQuit() {
    try {
      await this.client.quit();
      PixLogger.log({ message: 'Redis quit' });
    } catch (e) {
      PixLogger.error({ message: 'Redis quit error', error: e });
    }
  }

  async onApplicationShutdown() {
    await this.safelyQuit();
  }
}
