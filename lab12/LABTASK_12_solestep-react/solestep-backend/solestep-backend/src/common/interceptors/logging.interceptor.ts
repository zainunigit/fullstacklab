import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { flowLog } from '../utils/flow-logger';

/**
 * STAGE 3 / 7 - INTERCEPTOR
 * Before: records which controller method is about to run.
 * After: records how long the controller + service took.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const target = `${context.getClass().name}.${context.getHandler().name}()`;
    const startedAt = Date.now();

    flowLog('3 INTERCEPTOR (before)', `LoggingInterceptor -> about to run ${target}`);

    return next.handle().pipe(
      tap({
        next: () => flowLog('7 INTERCEPTOR (after)', `LoggingInterceptor -> ${target} finished in ${Date.now() - startedAt}ms`),
        error: (err) =>
          flowLog('7 INTERCEPTOR (after)', `LoggingInterceptor -> ${target} FAILED after ${Date.now() - startedAt}ms (${err?.message})`),
      }),
    );
  }
}
