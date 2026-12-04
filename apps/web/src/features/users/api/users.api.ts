import { usersContract } from '@stack88/contracts';
import type { User } from '@stack88/schemas';

import { callEndpoint } from '$/lib/api-client';

export function getMe(signal?: AbortSignal): Promise<User> {
  return callEndpoint(usersContract.me, { signal });
}
