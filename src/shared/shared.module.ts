import { Global, Module } from "@nestjs/common";
import { PrismaService } from "./services/prisma.service";
import { RedisModule } from "./redis/redis.module";
import { ConfigModule } from '@nestjs/config';
import { default as BaseConfig } from 'config/base';
import { ThrottlerService } from "./services/throttler.service";
import { RedisProvider } from "./redis/redis.provider";
@Global()
@Module({
  imports: [ConfigModule.forRoot({
    isGlobal: true,
    load: [
      BaseConfig
    ]
  }), RedisModule],
  providers: [PrismaService, RedisProvider, ThrottlerService],
  controllers: [],
  exports: [PrismaService, RedisModule, ThrottlerService],
})
export class SharedModule {}

