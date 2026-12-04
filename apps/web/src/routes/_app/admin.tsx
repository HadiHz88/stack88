import { createFileRoute, redirect } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Text } from '@monostack-kit/ui';

import { AdminUsersCard } from '$/features/auth/components/AdminUsersCard';
import { ADMIN_ROLE } from '$/features/auth/model/auth.constants';
import { adminUsersQueryOptions } from '$/features/auth/queries/auth.queries';
import { i18n } from '$/lib/i18n/i18n';
import { prefetchQueryQuietly } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_app/admin')({
  beforeLoad: ({ context }) => {
    if (context.session.user.role !== ADMIN_ROLE) {
      // TanStack Router redirects by throwing a Redirect object.
      // oxlint-disable-next-line @typescript-eslint/only-throw-error
      throw redirect({ to: '/', replace: true });
    }
  },
  head: () => pageTitle(i18n.t('admin')),
  loader: ({ context }) => prefetchQueryQuietly(context.queryClient, adminUsersQueryOptions),
  component: AdminPage,
});

function AdminPage() {
  const { t } = useTranslation('auth');

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <Text render={(props) => <h1 {...props}>{props.children}</h1>} variant="title">
          {t('admin.title')}
        </Text>
        <Text tone="muted" variant="body">
          {t('admin.subtitle')}
        </Text>
      </header>

      <AdminUsersCard />
    </div>
  );
}
