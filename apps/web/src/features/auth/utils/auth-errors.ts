import { i18n } from '$/lib/i18n';

type FetchLikeError = {
  status?: unknown;
  statusText?: unknown;
  message?: unknown;
};

export function authErrorMessage(error: unknown): string {
  if (error instanceof TypeError) return i18n.t('errors.network');

  const { status, statusText, message } = (error ?? {}) as FetchLikeError;

  if (status === 0 || statusText === 'Fetch Error') return i18n.t('errors.network');
  if (typeof status === 'number' && status >= 500) return i18n.t('errors.serviceUnavailable');
  if (typeof message === 'string' && message.trim().length > 0) return message;

  return i18n.t('errors.unexpected');
}
