import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import type { NodeRequest, NodeResponse } from '@nestjs/platform-node';
import type { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

import { REQUEST_ID_HEADER } from '../http/request-id.constants.js';
import { getRequestPath } from '../http/request.utils.js';

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(RequestLoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<NodeRequest>();
    const start = Date.now();
    // Strip query parameters so signed-URL signatures are never logged.
    const url = getRequestPath(request);
    const requestId = request.headers[REQUEST_ID_HEADER];

    const logRequest = (statusCode: number): void => {
      this.logger.log('HTTP request', {
        ...(typeof requestId === 'string' ? { requestId } : {}),
        method: request.method,
        url,
        statusCode,
        durationMs: Date.now() - start,
      });
    };

    return next.handle().pipe(
      tap({
        next: () => {
          const response = context.switchToHttp().getResponse<NodeResponse>();
          logRequest(response.statusCode);
        },
        error: (error: unknown) => {
          const statusCode =
            error instanceof HttpException ? error.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
          logRequest(statusCode);
        },
      }),
    );
  }
}
