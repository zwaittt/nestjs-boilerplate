import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

@Injectable()
export class GlobalHeaderMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const globalHeaders = { 'cache-control': 'no-store' };

    // 设置响应头
    Object.entries(globalHeaders).forEach(([headerName, headerValue]) => {
      res.setHeader(headerName, headerValue);
    });
    next();
  }
}
