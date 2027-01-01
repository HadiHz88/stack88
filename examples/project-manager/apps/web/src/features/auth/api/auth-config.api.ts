import { authContract } from '@project-manager/contracts';
import type { AuthConfig } from '@project-manager/schemas';

import { callEndpoint } from '$/lib/api-client';

export function getAuthConfig(signal?: AbortSignal): Promise<AuthConfig> {
  return callEndpoint(authContract.config, { signal });
}
