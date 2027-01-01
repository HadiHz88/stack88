import { createFileRoute, redirect } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ADMIN_ROLE } from '@project-manager/schemas';

import { AdminUsersCard } from '$/features/users/components/AdminUsersCard';
import { adminUsersSearchSchema } from '$/features/users/model/admin-users.schema';
import { adminUsersQueryOptions } from '$/features/users/queries/users.queries';
import { i18n } from '$/lib/i18n/i18n';
import { prefetchQueryQuietly } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';
import { PageBreadcrumbs } from '$/shared/components/layout/PageBreadcrumbs';
import { PageHeader } from '$/shared/components/layout/PageHeader';

export const Route = createFileRoute('/_app/admin')({
  beforeLoad: ({ context }) => {
    if (context.session.user.role !== ADMIN_ROLE) {
      // TanStack Router redirects by throwing a Redirect object.
      // oxlint-disable-next-line @typescript-eslint/only-throw-error
      throw redirect({ to: '/', replace: true });
    }
  },
  validateSearch: adminUsersSearchSchema,
  loaderDeps: ({ search }) => search,
  head: () => pageTitle(i18n.t('admin')),
  loader: ({ context, deps }) =>
    prefetchQueryQuietly(context.queryClient, adminUsersQueryOptions(deps)),
  component: AdminPage,
});

function AdminPage() {
  const { t } = useTranslation('users');
  const { t: tCommon } = useTranslation();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { session } = Route.useRouteContext();

  return (
    <div className="space-y-10">
      <PageHeader
        breadcrumbs={<PageBreadcrumbs current={tCommon('admin')} />}
        description={t('admin.subtitle')}
        title={t('admin.title')}
      />

      <AdminUsersCard
        currentUserId={session.user.id}
        onSearchChange={(patch) =>
          void navigate({ search: (previous) => ({ ...previous, ...patch }) })
        }
        search={search}
      />
    </div>
  );
}
