import { passkeyClient } from '@better-auth/passkey/client';
import {
  emailOTPClient,
  inferAdditionalFields,
  magicLinkClient,
  twoFactorClient,
} from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';

import {
  readDesktopAuthToken,
  setDesktopTwoFactorHeader,
  storeDesktopAuthToken,
} from '$/lib/desktop-auth.utils';
import { env } from '$/lib/env';
import { getLocale } from '$/lib/i18n/i18n';

export const authClient = createAuthClient({
  // Must match AUTH_BASE_PATH in the API.
  baseURL: env.VITE_API_URL,
  plugins: [
    // The role guards the admin pages; the users API, not this client, is what changes it.
    inferAdditionalFields({ user: { role: { type: 'string', required: false, input: false } } }),
    emailOTPClient(),
    magicLinkClient(),
    twoFactorClient(),
    passkeyClient(),
  ],
  fetchOptions: {
    credentials: 'include',
    auth: { type: 'Bearer', token: readDesktopAuthToken },
    onRequest(context) {
      context.headers.set('accept-language', getLocale());
      setDesktopTwoFactorHeader(context.headers);
    },
    onSuccess(context) {
      storeDesktopAuthToken(context.response);
    },
  },
});

export type AuthSession = typeof authClient.$Infer.Session;
