import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import type { Request, Response } from 'express';
import { ZodValidationException } from 'nestjs-zod';
import { PixLogger } from '@pixocial/nestjs-shared';

@Injectable()
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    if (host.getType() !== 'http') {
      return;
    }
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const exceptionRes = exception instanceof HttpException ? exception.getResponse() : undefined;
    if (exception instanceof ZodValidationException) {
      exception.message = exception.getZodError().errors.map(item => `${item.path.join('.')} ${item.message}`).join(';');
    }
    const message = exception.message || exception?.response?.message || 'internal server error';
    const res = {
      ...(typeof exceptionRes === 'object') && !(exception instanceof ZodValidationException) ? exceptionRes : {},
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message,
    };
    if (res.statusCode >= 500) {
      PixLogger.error({
        uid: request.user?.uid,
        ...res,
      });
    }
    response.status(status).json(res);
  }
}
