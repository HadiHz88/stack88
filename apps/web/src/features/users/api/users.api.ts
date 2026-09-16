import { userSchema, type User } from '@monostack-kit/schemas';

import { apiFetch } from '$/lib/api-client';

export function getMe(signal?: AbortSignal): Promise<User> {
  return apiFetch('/users/me', { schema: userSchema, signal });
}
