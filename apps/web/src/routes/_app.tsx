import { createFileRoute, Navigate, Outlet } from '@tanstack/react-router';

import { useSession } from '$/features/auth/hooks/useSession';
import { useI18n } from '$/lib/i18n';
import { Header } from '$/shared/components/layout/Header';

export const Route = createFileRoute('/_app')({
  component: AppLayout,
});

function AppLayout() {
  const { t } = useI18n();
  const { user, isPending, error, refetch } = useSession();

  if (isPending) {
    return (
      <main className="grid min-h-svh place-items-center bg-canvas text-sm text-muted">
        {t('common.loading')}
      </main>
    );
  }

  // A failed request is not a signed-out visitor; redirecting would evict them.
  if (user === null && error !== null) {
    return (
      <main className="grid min-h-svh place-items-center bg-canvas px-6 text-ink">
        <div className="max-w-sm space-y-4 text-center">
          <h1 className="font-semibold tracking-tight">{t('common.errors.sessionLoadTitle')}</h1>
          <p className="text-sm text-muted">{t('common.errors.sessionLoadBody')}</p>
          <button
            className="rounded-md border border-line bg-surface px-4 py-2 text-sm font-medium"
            onClick={() => void refetch()}
            type="button"
          >
            {t('common.retry')}
          </button>
        </div>
      </main>
    );
  }

  if (user === null) {
    return (
      <Navigate
        replace
        search={{ redirect: `${window.location.pathname}${window.location.search}` }}
        to="/sign-in"
      />
    );
  }

  return (
    <div className="min-h-svh bg-canvas text-ink">
      <Header />
      <main className="mx-auto max-w-5xl px-6 py-16">
        <Outlet />
      </main>
    </div>
  );
}
