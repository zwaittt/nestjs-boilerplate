import { Provider } from '@nestjs/common';
import Redis, { Callback, Result } from 'ioredis';
import { ConfigService } from '@nestjs/config';
import { GlobalConfig } from '@/config/configuration';
import { REDIS_CLIENT } from '@/utils/constants';

declare module 'ioredis' {
  interface RedisCommander<Context> {
    hsetEX(
      key: string,
      field: string,
      value: string | number | Buffer,
      expire: number,
      callback?: Callback<string>
    ): Result<string, Context>;

    zaddEX(
      key: string,
      score: number,
      member: string | number | Buffer,
      expire: number,
      callback?: Callback<string>
    ): Result<string, Context>;
  }
}

export type RedisClient = Redis;

export const RedisProvider: Provider = {
  useFactory: (config: ConfigService<GlobalConfig, true>): RedisClient => {
    const { host, port, prefix, password } = config.get('redis', { infer: true });
    return new Redis({
      host,
      port,
      password,
      keyPrefix: prefix,
    });
  },
  inject: [ConfigService],
  provide: REDIS_CLIENT,
};
