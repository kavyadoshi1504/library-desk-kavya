import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import { Response } from 'express';
import { AppException } from './exceptions';
@Catch()
export class AllExceptionFilter implements ExceptionFilter {
  catch(e: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    let status = 500;
    let code = 'INTERNAL_ERROR';
    let message = 'Something went wrong';
    if (e instanceof AppException) {
      ({ status, code, message } = e);
    } else if (e instanceof HttpException) {
      status = e.getStatus();
      const r = e.getResponse() as string | { message?: string | string[] };
      const m = typeof r === 'string' ? r : (r.message ?? e.message);
      message = Array.isArray(m) ? m.join('; ') : m;
      code =
        status === 400
          ? 'VALIDATION_ERROR'
          : status === 413
            ? 'PAYLOAD_TOO_LARGE'
            : status === 429
              ? 'RATE_LIMITED'
              : `HTTP ${status}`;
    } else {
      console.error(e);
    }
    res.status(status).json({ success: false, error: { code, message } });
  }
}
