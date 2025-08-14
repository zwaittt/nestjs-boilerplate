import { ExecutionContext, MiddlewareConsumer, Module, NestModule, OnApplicationShutdown } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ClsModule, ClsService } from 'nestjs-cls';
import { Request, Response } from 'express';
import { isRabbitContext } from '@golevelup/nestjs-rabbitmq';
import { ConsumeMessage } from 'amqplib';
import { PixLogger, PixLoggerModule } from '@pixocial/nestjs-shared';
import { AppController } from './app.controller';
import { genConfigurations } from './config/configuration';
import { UsersModule } from './modules/users/users.module';
import { SharedModule } from './modules/shared/shared.module';
import { GlobalExceptionFilter } from './filters/exception.filter';
import { MQ_HEADER_TRACE_ID, TRACE_ID } from './utils/constants';
import { GlobalHeaderMiddleware } from './middleware/header';
import { HealthModule } from './modules/health/health.module';
import { nodeRequire } from './utils/tools';

function importPrometheus() {
  try {
    const PrometheusModule = nodeRequire('@willsoto/nestjs-prometheus')?.PrometheusModule;
    return PrometheusModule.register();
  } catch {
    return null;
  }
}
@Module({
  imports: [
    importPrometheus(),
    ConfigModule.forRoot({
      load: [genConfigurations],
      envFilePath: process.env.RUNNING_ENV === 'development'
        ? ['.env.local', `.env.${process.env.RUNNING_ENV}`]
        : [`.env.${process.env.RUNNING_ENV}`],
      isGlobal: true,
    }),
    ClsModule.forRoot({
      global: true,
      middleware: {
        mount: true,
        generateId: true,
        setup(cls: ClsService, req: Request, res: Response) {
          res.set('X-Request-Id', cls.getId());
        },
      },
      guard: {
        mount: true,
        setup(cls: ClsService, context: ExecutionContext) {
          if (isRabbitContext(context)) {
            const amqpMsg: ConsumeMessage = context.getArgByIndex(1);
            cls.set(TRACE_ID, amqpMsg?.properties?.headers?.[MQ_HEADER_TRACE_ID]);
          }
        },
      },
    }),
    PixLoggerModule.forRootAsync({
      useFactory: (clsService: ClsService) => ({
        handler: () => ({
          requestId: clsService.get('X-Request-Id'),
        }),
      }),
      inject: [ClsService],
    }),
    UsersModule,
    SharedModule,
    HealthModule,
  ].filter(Boolean),
  providers: [
    {
      provide: 'APP_FILTER',
      useClass: GlobalExceptionFilter,
    },
  ],
  controllers: [AppController],
})
export class AppModule implements NestModule, OnApplicationShutdown {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(GlobalHeaderMiddleware)
      .forRoutes('{*splat}');
  }

  onApplicationShutdown(signal?: string) {
    PixLogger.log({ message: 'Application shutdown', signal });
  }
}
