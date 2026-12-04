import { useSuspenseQuery } from '@tanstack/react-query';

import type { AuthSession } from '$/features/auth/api/auth-client';
import { sessionQueryOptions } from '$/features/auth/queries/auth.queries';

// Safe inside `_app/*`: `_app.tsx`'s `beforeLoad` populates the cache and redirects signed-out users.
export function useSession(): AuthSession {
  const { data } = useSuspenseQuery(sessionQueryOptions);

  if (data === null) {
    throw new Error('useSession requires an authenticated route');
  }

  return data;
}
