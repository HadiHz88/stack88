import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';

import { AuthShell } from '$/features/auth/components/AuthShell';
import { authRedirectSearchSchema } from '$/features/auth/model/auth.schema';
import { authConfigQueryOptions, sessionQueryOptions } from '$/features/auth/queries/auth.queries';
import { parseRedirectTarget } from '$/features/auth/utils/redirect-target.utils';

export const Route = createFileRoute('/_auth')({
  validateSearch: authRedirectSearchSchema,
  beforeLoad: async ({ context, search }) => {
    const session = await context.queryClient.query(sessionQueryOptions).catch(() => null);

    if (session !== null) {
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
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <AuthShell>
      <Outlet />
    </AuthShell>
  );
}
