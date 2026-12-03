import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';

import { SessionErrorFallback } from '$/features/auth/components/SessionErrorFallback';
import { sessionQueryOptions } from '$/features/auth/queries/auth.queries';
import { Header } from '$/shared/components/layout/Header';

export const Route = createFileRoute('/_app')({
  beforeLoad: async ({ context, location }) => {
    const session = await context.queryClient.query(sessionQueryOptions);

    if (session === null) {
      // TanStack Router redirects by throwing a Redirect object.
      // oxlint-disable-next-line @typescript-eslint/only-throw-error
      throw redirect({
        to: '/sign-in',
        search: { redirect: location.href },
        replace: true,
      });
    }

    return { session };
  },
  errorComponent: SessionErrorFallback,
  component: AppLayout,
});

function AppLayout() {
  return (
    <div className="min-h-svh bg-canvas text-ink">
      <Header />
      <main className="mx-auto max-w-5xl px-6 py-16">
        <Outlet />
      </main>
    </div>
  );
}
