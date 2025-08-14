import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { AxiosModule } from '@pixocial/nestjs-shared';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { SharedModule } from '../shared/shared.module';

@Module({
  imports: [
    ConfigModule,
    SharedModule,
    JwtModule,
    AxiosModule.register(({
      baseURL: 'https://api.pixocial.com',
      requestInterceptors: [
        (config) => {
          config.headers.set('X-Pixcc-Client', 'xxx');
          return config;
        },
      ],
    })),
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
