import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { ClsService } from 'nestjs-cls';
import { GlobalConfig } from '@/config/configuration';
import { TRACE_UID } from '@/utils/constants';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService<GlobalConfig, true>,
    private readonly clsService: ClsService,
  ) {}

  async canActivate(context: ExecutionContext) {
    if (['http', 'rmq'].includes(context.getType<CtxType>())) {
      this.clsService.set(TRACE_UID, 'unknown');
    }
    const isPublic = this.reflector.get<boolean>(
      'public',
      context.getHandler(),
    );

    const request = context.switchToHttp().getRequest<Request>();
    try {
      const { jwtSecret, jwtIssuer } = this.configService.get('auth', { infer: true });
      const { tokenKey } = this.configService.get('cookies', { infer: true });
      const token = request.cookies[tokenKey];
      const { email, uid, name } = await this.jwtService.verifyAsync(token, {
        secret: jwtSecret,
        issuer: jwtIssuer,
      });
      request.user = { email, uid, name };
      this.clsService.set(TRACE_UID, uid);
      return true;
    } catch (error) {
      if (isPublic) return true;
      throw new UnauthorizedException();
    }
  }
}
