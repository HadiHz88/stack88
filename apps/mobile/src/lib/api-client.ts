import type { EndpointContract, EndpointResponse } from '@stack88/contracts';
import { createApiClient, type CallEndpointArgs } from '@stack88/contracts/client';

import { env } from './env';
import { getLocale } from './i18n/i18n';

const mobileClient = createApiClient({
  baseUrl: env.EXPO_PUBLIC_API_URL,
  // Better Auth Expo manages session cookies in SecureStore rather than browser jars.
  credentials: 'omit',
  getLocale,
});

export function callEndpoint<T extends EndpointContract>(
  endpoint: T,
  ...args: CallEndpointArgs<T, { cookie?: string }>
): Promise<EndpointResponse<T>> {
  const [options] = args;

  if (options?.cookie === undefined) {
    return mobileClient.callEndpoint(endpoint, ...args);
  }

  return mobileClient.callEndpoint(endpoint, {
    ...options,
    headers: { ...options.headers, cookie: options.cookie },
  });
}
