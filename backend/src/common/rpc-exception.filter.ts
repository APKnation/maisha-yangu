import { Catch, HttpException, Logger } from '@nestjs/common';
import type { RpcExceptionFilter } from '@nestjs/common';
import { throwError } from 'rxjs';
import type { Observable } from 'rxjs';

/** Serialises errors so the caller can rebuild the right HTTP status. */
@Catch()
export class RpcErrorFilter implements RpcExceptionFilter {
  private readonly logger = new Logger(RpcErrorFilter.name);

  catch(exception: unknown): Observable<never> {
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      const message =
        typeof response === 'string'
          ? response
          : (response as { message?: string }).message;
      return throwError(() => ({ status: exception.getStatus(), message }));
    }
    this.logger.error(exception instanceof Error ? exception.stack : exception);
    return throwError(() => ({
      status: 500,
      message: 'Internal server error',
    }));
  }
}
