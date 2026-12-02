import { createApiClient } from '@monostack-kit/contracts/client';

import { env } from '$/lib/env';
import { getLocale } from '$/lib/i18n/i18n';

const apiClient = createApiClient({
  baseUrl: env.VITE_API_URL,
  // Session cookies are set by the API on another origin.
  credentials: 'include',
  getLocale,
});

export const { apiFetch, callEndpoint } = apiClient;
