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
import { tap } from 'rxjs/operators';

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Request');

  intercept(context: ExecutionContext, next: CallHandler) {
    const request = context.switchToHttp().getRequest<NodeRequest>();
    const start = Date.now();
    // Strip query parameters so signed-URL signatures are never logged.
    const url = (request.originalUrl ?? request.url ?? '').split('?')[0];
    const requestId = request.headers['x-request-id'];

    const logRequest = (statusCode: number) => {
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
