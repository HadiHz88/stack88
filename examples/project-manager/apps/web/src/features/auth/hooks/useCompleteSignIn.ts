import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';

import { sessionQueryOptions } from '$/features/auth/queries/auth.queries';
import { requiresTwoFactor } from '$/features/auth/utils/auth-errors.utils';
import { parseRedirectTarget } from '$/features/auth/utils/redirect-target.utils';

export function useCompleteSignIn(redirect: string | undefined) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return async (response?: unknown) => {
    if (requiresTwoFactor(response)) {
      await navigate({ to: '/sign-in/two-factor', search: { redirect } });
      return;
    }

    // Cached data belongs to the previous identity; prime the new session before navigating.
    queryClient.removeQueries();
    await queryClient.query({ ...sessionQueryOptions, staleTime: 0 });

    const target = parseRedirectTarget(redirect);

    await navigate({ to: target.pathname, search: target.search, replace: true });
  };
}
