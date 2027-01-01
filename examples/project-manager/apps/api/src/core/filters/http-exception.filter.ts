import {
  Catch,
  HttpException,
  HttpStatus,
  Logger,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import { I18nService } from '@nestjs/i18n';
import type { NodeRequest, NodeResponse } from '@nestjs/platform-node';

import { ERROR_CODES, REQUEST_ID_HEADER } from '@project-manager/schemas';

import type { ExceptionBody } from './http-exception.types.js';
import {
  buildHttpErrorEnvelope,
  buildInternalErrorEnvelope,
  formatUnknownException,
  getErrorCode,
  getErrorMessageKey,
  getErrorMessageOverride,
  isTerminusHealthPayload,
  normalizeExceptionBody,
} from './http-exception.utils.js';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  constructor(private readonly i18n: I18nService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<NodeResponse>();

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const body = normalizeExceptionBody(exception.getResponse());

      if (isTerminusHealthPayload(statusCode, body)) {
        response.status(statusCode).json(body);
        return;
      }

      const errorCode = getErrorCode(exception, body, statusCode);
      const message = this.translateMessage(body, errorCode, statusCode);

      response
        .status(statusCode)
        .json(buildHttpErrorEnvelope(body, statusCode, errorCode, message));
      return;
    }

    const requestId = host.switchToHttp().getRequest<NodeRequest>().headers[REQUEST_ID_HEADER];

    if (exception instanceof Error) {
      this.logger.error(exception.message, { requestId }, exception.stack);
    } else {
      this.logger.error('Unhandled exception', { requestId }, formatUnknownException(exception));
    }

    response
      .status(HttpStatus.INTERNAL_SERVER_ERROR)
      .json(buildInternalErrorEnvelope(this.i18n.t(`errors.codes.${ERROR_CODES.INTERNAL_ERROR}`)));
  }

  private translateMessage(
    body: ExceptionBody,
    errorCode: string | undefined,
    statusCode: number,
  ): string {
    const override = getErrorMessageOverride(body);

    if (override !== undefined) {
      if (this.i18n.exists(override.i18nKey)) {
        return this.i18n.translate(override.i18nKey, { args: override.args });
      }

      // The filter must never throw, so an unknown key falls back to the error code's message.
      this.logger.warn(`Unknown error message key "${override.i18nKey}"`);
    }

    return this.i18n.t(getErrorMessageKey(errorCode, statusCode), { args: override?.args });
  }
}
