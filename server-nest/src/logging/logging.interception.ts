import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { LoggerService } from './logger.service';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private loggerService: LoggerService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const start = Date.now();
    const { method, url, ip, headers } = req;
    const userAgent = headers['user-agent'] || '';
    const userId = req.user?.id;

    return next.handle().pipe(
      tap((response) => {
        const statusCode = context.switchToHttp().getResponse().statusCode;
        const duration = Date.now() - start;
        this.loggerService.logRequest({
          level: statusCode >= 400 ? 'error' : 'info',
          message: `${method} ${url} - ${statusCode} (${duration}ms)`,
          method,
          url,
          statusCode,
          userId,
          ip: ip || '',
          userAgent,
        }).catch(console.error);
      }),
      catchError((err) => {
        const statusCode = err.status || 500;
        this.loggerService.logRequest({
          level: 'error',
          message: err.message,
          method,
          url,
          statusCode,
          userId,
          ip: ip || '',
          userAgent,
          stack: err.stack,
        }).catch(console.error);
        throw err;
      }),
    );
  }
}