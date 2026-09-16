import { createAuthClient } from 'better-auth/react';

import { env } from '$/lib/env';

export const authClient = createAuthClient({
  // Must match AUTH_BASE_PATH in the API.
  baseURL: env.VITE_API_URL,
  fetchOptions: { credentials: 'include' },
});
