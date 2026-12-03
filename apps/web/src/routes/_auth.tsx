import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';

import { Separator } from '@monostack-kit/ui';

import { authRedirectSearchSchema } from '$/features/auth/model/auth.schema';
import { sessionQueryOptions } from '$/features/auth/queries/auth.queries';
import { parseRedirectTarget } from '$/features/auth/utils/redirect-target.utils';
import { LocaleSwitcher } from '$/shared/components/LocaleSwitcher';
import { ThemeToggle } from '$/shared/components/ThemeToggle';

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
  },
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <div className="relative grid min-h-svh place-items-center bg-canvas px-6 text-ink">
      <div className="absolute end-6 top-4 flex items-center gap-3">
        <ThemeToggle />
        <Separator orientation="vertical" />
        <LocaleSwitcher />
      </div>
      <div className="w-full max-w-sm">
        <Outlet />
      </div>
    </div>
  );
}
