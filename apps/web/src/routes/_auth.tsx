import { createFileRoute, Navigate, Outlet } from '@tanstack/react-router';
import { z } from 'zod';

import { useSession } from '$/features/auth/hooks/useSession';
import { parseRedirectTarget } from '$/features/auth/utils/redirect-target';

export const Route = createFileRoute('/_auth')({
  component: AuthLayout,
  validateSearch: z.object({
    redirect: z.string().optional().catch(undefined),
  }),
});

function AuthLayout() {
  const { redirect } = Route.useSearch();
  const { user, isPending } = useSession();

  if (isPending) {
    return (
      <main className="grid min-h-svh place-items-center bg-canvas text-sm text-muted">
        Loading…
      </main>
    );
  }

  if (user !== null) {
    const target = parseRedirectTarget(redirect);

    return <Navigate replace search={target.search} to={target.pathname} />;
  }

  return (
    <div className="grid min-h-svh place-items-center bg-canvas px-6 text-ink">
      <div className="w-full max-w-sm">
        <Outlet />
      </div>
    </div>
  );
}
