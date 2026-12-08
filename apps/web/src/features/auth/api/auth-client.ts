import { passkeyClient } from '@better-auth/passkey/client';
import {
  adminClient,
  emailOTPClient,
  magicLinkClient,
  twoFactorClient,
} from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';

import { readDesktopAuthToken, storeDesktopAuthToken } from '$/lib/desktop-auth.utils';
import { env } from '$/lib/env';
import { getLocale } from '$/lib/i18n/i18n';

export const authClient = createAuthClient({
  // Must match AUTH_BASE_PATH in the API.
  baseURL: env.VITE_API_URL,
  plugins: [adminClient(), emailOTPClient(), magicLinkClient(), twoFactorClient(), passkeyClient()],
  fetchOptions: {
    credentials: 'include',
    auth: { type: 'Bearer', token: readDesktopAuthToken },
    onRequest(context) {
      context.headers.set('accept-language', getLocale());
    },
    onSuccess(context) {
      storeDesktopAuthToken(context.response);
    },
  },
});

export type AuthSession = typeof authClient.$Infer.Session;
