import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  StreamableFile,
} from '@nestjs/common';
import { Request } from 'express';
import { map } from 'rxjs';
import { toCamel, toSnake } from './case';
@Injectable()
export class EnvelopeInterceptor implements NestInterceptor {
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const req = ctx.switchToHttp().getRequest<Request>();
    req.body = toCamel(req.body);
    req.query = toCamel(req.query) as Request['query'];
    return next
      .handle()
      .pipe(
        map((data: unknown) =>
          data instanceof StreamableFile
            ? data
            : { success: true, data: toSnake(data) },
        ),
      );
  }
}
