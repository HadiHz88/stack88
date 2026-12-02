import { createFileRoute, Navigate, Outlet } from '@tanstack/react-router';

import { useSession } from '$/features/auth/hooks/useSession';
import { authRedirectSearchSchema } from '$/features/auth/model/auth.schema';
import { parseRedirectTarget } from '$/features/auth/utils/redirect-target.utils';
import { LoadingScreen } from '$/shared/components/LoadingScreen';
import { LocaleSwitcher } from '$/shared/components/LocaleSwitcher';

export const Route = createFileRoute('/_auth')({
  component: AuthLayout,
  validateSearch: authRedirectSearchSchema,
});

function AuthLayout() {
  const { redirect } = Route.useSearch();
  const { user, isPending } = useSession();

  if (isPending) {
    return <LoadingScreen />;
  }

  if (user !== null) {
    const target = parseRedirectTarget(redirect);

    return <Navigate replace search={target.search} to={target.pathname} />;
  }

  return (
    <div className="relative grid min-h-svh place-items-center bg-canvas px-6 text-ink">
      <div className="absolute top-4 right-6">
        <LocaleSwitcher />
      </div>
      <div className="w-full max-w-sm">
        <Outlet />
      </div>
    </div>
  );
}
