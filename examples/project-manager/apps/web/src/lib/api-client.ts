import { createApiClient } from '@project-manager/contracts/client';

import { desktopAuthHeaders } from '$/lib/desktop-auth.utils';
import { env } from '$/lib/env';
import { getLocale } from '$/lib/i18n/i18n';

const apiClient = createApiClient({
  baseUrl: env.VITE_API_URL,
  // Browsers send the API's cross-origin session cookie; the desktop app sends a bearer token.
  credentials: 'include',
  getHeaders: desktopAuthHeaders,
  getLocale,
});

export const { apiFetch, callEndpoint } = apiClient;
