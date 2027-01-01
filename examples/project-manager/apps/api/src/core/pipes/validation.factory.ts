import { BadRequestException } from '@nestjs/common';
import { I18nStandardSchemaValidationPipe, t } from '@nestjs/i18n';

import { ERROR_CODES, type ValidationError } from '@project-manager/schemas';

import { VALIDATION_MESSAGE_NAMESPACE } from './validation.constants.js';
import { issueField, validationIssueKeys } from './validation.utils.js';

export function createValidationPipe(): I18nStandardSchemaValidationPipe {
  return new I18nStandardSchemaValidationPipe({
    namespace: VALIDATION_MESSAGE_NAMESPACE,
    issueKeys: validationIssueKeys,
    exceptionFactory: (issues) => {
      const validationErrors: ValidationError[] = issues.map((issue) => {
        const field = issueField(issue);

        // @nestjs/i18n leaves an issue about the whole input (no path) in the library's English.
        return { field, message: field === '' ? t('errors.validation.invalid') : issue.message };
      });

      return new BadRequestException(
        { ctx: { validationErrors } },
        { errorCode: ERROR_CODES.VALIDATION_FAILED },
      );
    },
  });
}
