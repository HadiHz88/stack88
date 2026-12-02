import { t } from '$/lib/i18n';

type FetchLikeError = {
  status?: unknown;
  statusText?: unknown;
  message?: unknown;
};

export function authErrorMessage(error: unknown): string {
  if (error instanceof TypeError) return t('common.errors.network');

  const { status, statusText, message } = (error ?? {}) as FetchLikeError;

  if (status === 0 || statusText === 'Fetch Error') return t('common.errors.network');
  if (typeof status === 'number' && status >= 500) return t('common.errors.serviceUnavailable');
  if (typeof message === 'string' && message.trim().length > 0) return message;

  return t('common.errors.unexpected');
}
