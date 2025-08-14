import { NestFactory } from '@nestjs/core';
import { VersioningType } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { patchNestJsSwagger } from 'nestjs-zod';
import { json, urlencoded } from 'express';
import { ConfigService } from '@nestjs/config';
import * as cookieParser from 'cookie-parser';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { SWAGGER_AUTH_KEY } from './utils/constants';
import { GlobalConfig } from './config/configuration';

async function bootstrap() {
  // https://github.com/risen228/nestjs-zod#openapi-swagger-support
  patchNestJsSwagger();

  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.set('query parser', 'extended'); // Enable extended query parser for Express v5 compatibility
  const configService = app.get(ConfigService<GlobalConfig, true>);
  const env = configService.get('runningEnv', { infer: true });
  /**
   * @todo complete the cors configuration.
   */
  app.enableCors({
    origin: env === 'test'
      ? true // adaptive CORS for test stage
      : [
          // TODO: place your CORS domains here

        ],
    maxAge: env === 'development' ? 0 : 43200,
    credentials: true,
  });
  app.use(cookieParser());

  app.set('trust proxy', true);
  app.setGlobalPrefix('/api');
  app.use(json({ limit: '50mb' })); // escape entity too large error
  app.enableVersioning({
    type: VersioningType.URI,
  });
  app.use(urlencoded({ extended: true, limit: '20mb' }));
  app.enableShutdownHooks();
  if (env !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('NestJS Web API')
      .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, SWAGGER_AUTH_KEY)
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  }

  await app.listen(8082);
}
bootstrap();
