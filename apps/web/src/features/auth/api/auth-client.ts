import { adminClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';

import { env } from '$/lib/env';
import { getLocale } from '$/lib/i18n/i18n';

export const authClient = createAuthClient({
  // Must match AUTH_BASE_PATH in the API.
  baseURL: env.VITE_API_URL,
  plugins: [adminClient()],
  fetchOptions: {
    credentials: 'include',
    onRequest(context) {
      context.headers.set('accept-language', getLocale());
    },
  },
});

export type AuthSession = typeof authClient.$Infer.Session;
