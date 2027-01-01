import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';

import { AuthErrorFallback } from '$/features/auth/components/AuthErrorFallback';
import { AuthShell } from '$/features/auth/components/AuthShell';
import { RESET_PASSWORD_PATH } from '$/features/auth/model/auth.constants';
import { authRedirectSearchSchema } from '$/features/auth/model/auth.schema';
import { authConfigQueryOptions, sessionQueryOptions } from '$/features/auth/queries/auth.queries';
import { parseRedirectTarget } from '$/features/auth/utils/redirect-target.utils';
import { LoadingScreen } from '$/shared/components/LoadingScreen';

export const Route = createFileRoute('/_auth')({
  validateSearch: authRedirectSearchSchema,
  beforeLoad: async ({ context, search, location }) => {
    const session = await context.queryClient.query(sessionQueryOptions).catch(() => null);

    // Someone who joined with a social provider opens the link to their first password signed in.
    if (session !== null && location.pathname !== RESET_PASSWORD_PATH) {
      const target = parseRedirectTarget(search.redirect);
      // TanStack Router redirects by throwing a Redirect object.
      // oxlint-disable-next-line @typescript-eslint/only-throw-error
      throw redirect({
        to: target.pathname,
        search: target.search,
        replace: true,
      });
    }

    return { authConfig: await context.queryClient.query(authConfigQueryOptions) };
  },
  pendingComponent: LoadingScreen,
  errorComponent: AuthErrorFallback,
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <AuthShell>
      <Outlet />
    </AuthShell>
  );
}
