import { authContract } from '@stack88/contracts';
import type { AuthConfig } from '@stack88/schemas';

import { callEndpoint } from '$/lib/api-client';

export function getAuthConfig(signal?: AbortSignal): Promise<AuthConfig> {
  return callEndpoint(authContract.config, { signal });
}
