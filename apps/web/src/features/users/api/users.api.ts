import { usersContract } from '@monostack-kit/contracts';
import type { User } from '@monostack-kit/schemas';

import { callEndpoint } from '$/lib/api-client';

export function getMe(signal?: AbortSignal): Promise<User> {
  return callEndpoint(usersContract.me, { signal });
}
