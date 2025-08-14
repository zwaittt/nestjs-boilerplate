import { Global, Module } from '@nestjs/common';
import { MessageHandlerErrorBehavior, RabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { FeishuModule } from '@pixocial/nestjs-feishu';
import { PixLogger } from '@pixocial/nestjs-shared';
import { GlobalConfig } from '@/config/configuration';
import { DELAYED_EXCHANGE, DIRECT_EXCHANGE } from '@/utils/constants';
import { PrismaService } from './prisma/prisma.service';
import { AppConfig } from './config/config.service';
import { EmailService } from './email/email.service';
import { RedisModule } from './redis/redis.module';
import { ThrottlerService } from './throttler/throttler.service';
import { RedisProvider } from './redis/redis.provider';

@Global()
@Module({
  imports: [
    FeishuModule.forRootAsync(FeishuModule, {
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory(config: ConfigService<GlobalConfig, true>) {
        return {
          botId: config.get('feishu.bot', { infer: true }),
          env: config.get('runningEnv'),
          logger: PixLogger,
        };
      },
    }),
    RabbitMQModule.forRootAsync(RabbitMQModule, {
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService<GlobalConfig, true>) => {
        const { url } = config.get('mq', { infer: true });
        return ({
          exchanges: [
            {
              name: DIRECT_EXCHANGE,
              type: 'direct',
            },
            {
              name: DELAYED_EXCHANGE,
              type: 'x-delayed-message',
              options: {
                arguments: { 'x-delayed-type': 'direct' },
              },
            },
          ],
          uri: url,
          defaultSubscribeErrorBehavior: MessageHandlerErrorBehavior.NACK,
          connectionInitOptions: {
            wait: false,
          },
        });
      },
    }),
    RedisModule,
  ],
  controllers: [],
  providers: [PrismaService, AppConfig, EmailService, ThrottlerService, RedisProvider],
  exports: [PrismaService, AppConfig, EmailService, RabbitMQModule, RedisModule, ThrottlerService, FeishuModule],
})
export class SharedModule {}
