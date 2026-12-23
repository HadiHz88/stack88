import { createApiClient } from '@stack88/contracts/client';

import { authClient } from './auth-client';
import { env } from './env';
import { getLocale } from './i18n/i18n';

const mobileClient = createApiClient({
  baseUrl: env.EXPO_PUBLIC_API_URL,
  // Better Auth Expo keeps the session cookie in SecureStore rather than a browser jar, so each
  // call reads it back and sends it as a header.
  credentials: 'omit',
  getHeaders: async (): Promise<Record<string, string>> => {
    const cookie = await authClient.getCookie();
    return cookie === '' ? {} : { cookie };
  },
  getLocale,
});

export const { callEndpoint } = mobileClient;
