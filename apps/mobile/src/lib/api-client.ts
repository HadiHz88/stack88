import type { EndpointContract, EndpointResponse } from '@monostack-kit/contracts';
import { createApiClient, type CallEndpointOptions } from '@monostack-kit/contracts/client';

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
  options?: CallEndpointOptions<T> & { cookie?: string },
): Promise<EndpointResponse<T>> {
  if (!options) {
    return mobileClient.callEndpoint(endpoint);
  }

  const mergedHeaders = {
    ...options.headers,
    ...(options.cookie ? { cookie: options.cookie } : {}),
  };

  const nextOptions: CallEndpointOptions<T> = {
    ...options,
    headers: Object.keys(mergedHeaders).length > 0 ? mergedHeaders : undefined,
  };

  return mobileClient.callEndpoint(endpoint, nextOptions);
}
