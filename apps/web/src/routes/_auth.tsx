import { createFileRoute, Navigate, Outlet } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { useSession } from '$/features/auth/hooks/useSession';
import { parseRedirectTarget } from '$/features/auth/utils/redirect-target';
import { LocaleSwitcher } from '$/shared/components/LocaleSwitcher';

export const Route = createFileRoute('/_auth')({
  component: AuthLayout,
  validateSearch: z.object({
    redirect: z.string().optional().catch(undefined),
  }),
});

function AuthLayout() {
  const { t } = useTranslation();
  const { redirect } = Route.useSearch();
  const { user, isPending } = useSession();

  if (isPending) {
    return (
      <main className="grid min-h-svh place-items-center bg-canvas text-sm text-muted">
        {t('loading')}
      </main>
    );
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
