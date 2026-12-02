import { usersContract } from '@monostack-kit/contracts';
import type { User } from '@monostack-kit/schemas';

import { callEndpoint } from '../../../lib/api-client';
import { authClient } from '../../auth/api/auth-client';

export async function getMe(signal?: AbortSignal): Promise<User> {
  const cookie = await authClient.getCookie();
  return callEndpoint(usersContract.me, { cookie, signal });
}
