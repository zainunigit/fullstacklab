import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { flowLog } from '../utils/flow-logger';

export interface ApiResponse<T> {
  success: true;
  statusCode: number;
  message: string;
  data: T;
  path: string;
  timestamp: string;
}

/**
 * STAGE 7 - INTERCEPTOR (after)
 * Wraps every successful controller result in one standard envelope:
 *   { success, statusCode, message, data, path, timestamp }
 */
@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T>> {
    const http = context.switchToHttp();
    const req = http.getRequest();
    const res = http.getResponse();

    return next.handle().pipe(
      map((data) => {
        flowLog('7 INTERCEPTOR (after)', 'TransformInterceptor -> wrapping result in standard response');
        return {
          success: true as const,
          statusCode: res.statusCode,
          message: res.statusCode === 201 ? 'Created successfully' : 'Request successful',
          data: data ?? null,
          path: req.originalUrl,
          timestamp: new Date().toISOString(),
        };
      }),
    );
  }
}
