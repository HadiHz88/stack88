import { expoClient } from '@better-auth/expo/client';
import { adminClient } from 'better-auth/client/plugins';
import { createAuthClient } from 'better-auth/react';
import * as SecureStore from 'expo-secure-store';

import { env } from '../../../lib/env';
import { getLocale } from '../../../lib/i18n';

export const authClient = createAuthClient({
  baseURL: env.EXPO_PUBLIC_API_URL,
  plugins: [
    expoClient({
      scheme: 'monostack-kit',
      storagePrefix: 'monostack-kit',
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
