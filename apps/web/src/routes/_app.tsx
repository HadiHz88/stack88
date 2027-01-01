import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';

import { ADMIN_ROLE } from '@stack88/schemas';

import { AccountMenu } from '$/features/auth/components/AccountMenu';
import { EmailVerificationBanner } from '$/features/auth/components/EmailVerificationBanner';
import { SessionErrorFallback } from '$/features/auth/components/SessionErrorFallback';
import { authConfigQueryOptions, sessionQueryOptions } from '$/features/auth/queries/auth.queries';
import { Header } from '$/shared/components/layout/Header';
import { LoadingScreen } from '$/shared/components/LoadingScreen';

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

    return { session, authConfig: await context.queryClient.query(authConfigQueryOptions) };
  },
  pendingComponent: LoadingScreen,
  errorComponent: SessionErrorFallback,
  component: AppLayout,
});

function AppLayout() {
  const { session } = Route.useRouteContext();

  return (
    <div className="min-h-svh bg-canvas text-ink">
      <Header account={<AccountMenu />} isAdmin={session.user.role === ADMIN_ROLE} />
      <main className="mx-auto max-w-page px-gutter py-12 sm:py-16">
        <EmailVerificationBanner />
        <Outlet />
      </main>
    </div>
  );
}
