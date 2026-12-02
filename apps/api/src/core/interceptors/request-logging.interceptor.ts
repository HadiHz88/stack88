import {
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

    return next.handle().pipe(
      tap(() => {
        const response = context.switchToHttp().getResponse<NodeResponse>();
        const durationMs = Date.now() - start;
        const requestId = request.headers['x-request-id'];

        this.logger.log('HTTP request', {
          ...(typeof requestId === 'string' ? { requestId } : {}),
          method: request.method,
          url: request.originalUrl ?? request.url,
          statusCode: response.statusCode,
          durationMs,
        });
      }),
    );
  }
}
