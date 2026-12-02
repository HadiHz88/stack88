import { expoClient } from '@better-auth/expo/client';
import { adminClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';
import * as SecureStore from 'expo-secure-store';

import { EXPO_AUTH_SCHEME, EXPO_AUTH_STORAGE_PREFIX } from './auth-client.constants';
import { env } from './env';
import { getLocale } from './i18n/i18n';

export const authClient = createAuthClient({
  baseURL: env.EXPO_PUBLIC_API_URL,
  plugins: [
    expoClient({
      scheme: EXPO_AUTH_SCHEME,
      storagePrefix: EXPO_AUTH_STORAGE_PREFIX,
      storage: SecureStore,
    }),
    adminClient(),
  ],
  fetchOptions: {
    onRequest(context) {
      context.headers.set('accept-language', getLocale());
    },
  },
});
