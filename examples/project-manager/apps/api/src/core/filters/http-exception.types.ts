import type { ErrorCode } from '@project-manager/schemas';

export type ExceptionBody = string | Record<string, unknown> | undefined;

export type ErrorMessageKey = `errors.codes.${ErrorCode}`;

export type ErrorMessageOverride = {
  i18nKey: string;
  args?: Record<string, unknown>;
};
