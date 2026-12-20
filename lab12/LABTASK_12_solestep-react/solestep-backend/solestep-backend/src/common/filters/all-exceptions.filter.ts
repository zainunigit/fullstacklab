import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { flowLog } from '../utils/flow-logger';

/**
 * STAGE 8 - EXCEPTION FILTER (global)
 * Any error thrown by a middleware, guard, pipe, controller or service ends up here
 * and is turned into one consistent JSON error body.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const req = http.getRequest();
    const res = http.getResponse();

    let status: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errors: string[] | undefined;
    let error: string = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body: any = exception.getResponse();
      error = (typeof body === 'object' && body?.error) || HttpStatus[status] || exception.name;
      if (typeof body === 'string') {
        message = body;
      } else if (Array.isArray(body?.message)) {
        message = 'Validation failed';
        errors = body.message;
      } else {
        message = body?.message ?? exception.message;
      }
    } else if (this.isClientError(exception)) {
      // e.g. malformed JSON rejected by the body parser
      const e: any = exception;
      status = e.status ?? e.statusCode;
      error = HttpStatus[status] || 'Bad Request';
      message = e.type === 'entity.parse.failed' ? 'Malformed JSON in request body' : e.message || 'Bad request';
    } else {
      this.logger.error((exception as Error)?.stack || String(exception));
    }

    flowLog('8 EXCEPTION FILTER', `${status} ${error} -> ${message}${errors ? ` (${errors.length} validation errors)` : ''}`);

    res.status(status).json({
      success: false,
      statusCode: status,
      error,
      message,
      ...(errors ? { errors } : {}),
      path: req.originalUrl,
      method: req.method,
      requestId: req.requestId,
      timestamp: new Date().toISOString(),
    });
  }

  private isClientError(exception: any): boolean {
    const code = exception?.status ?? exception?.statusCode;
    return typeof code === 'number' && code >= 400 && code < 500;
  }
}
