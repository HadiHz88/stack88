import { useSuspenseQuery } from '@tanstack/react-query';

import { authConfigQueryOptions } from '$/features/auth/queries/auth.queries';
import { authMethodFlags } from '$/features/auth/utils/auth-config.utils';
import { isDesktop } from '$/lib/desktop.utils';

// Safe under `_auth` and `_app`, whose `beforeLoad` fills the cache.
export function useAuthMethods() {
  const { data } = useSuspenseQuery(authConfigQueryOptions);

  return authMethodFlags(data, isDesktop());
}
