import { createFileRoute, redirect } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ADMIN_ROLE } from '@stack88/schemas';
import { tableSearchSchema } from '@stack88/table';

import { CategoriesCard } from '$/features/categories/components/CategoriesCard';
import { categoriesQueryOptions } from '$/features/categories/queries/categories.queries';
import { PostsBreadcrumbs } from '$/features/posts/components/PostsBreadcrumbs';
import { i18n } from '$/lib/i18n/i18n';
import { prefetchQueryQuietly } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';
import { PageHeader } from '$/shared/components/layout/PageHeader';

export const Route = createFileRoute('/_app/posts/categories')({
  beforeLoad: ({ context }) => {
    if (context.session.user.role !== ADMIN_ROLE) {
      // TanStack Router redirects by throwing a Redirect object.
      // oxlint-disable-next-line @typescript-eslint/only-throw-error
      throw redirect({ to: '/posts', replace: true });
    }
  },
  validateSearch: tableSearchSchema,
  loaderDeps: ({ search }) => search,
  head: () => pageTitle(i18n.t('categories.title', { ns: 'posts' })),
  loader: ({ context, deps }) =>
    prefetchQueryQuietly(context.queryClient, categoriesQueryOptions(deps)),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { t } = useTranslation('posts');
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <div className="space-y-10">
      <PageHeader
        breadcrumbs={<PostsBreadcrumbs current={t('categories.title')} />}
        description={t('categories.subtitle')}
        title={t('categories.title')}
      />

      <CategoriesCard
        onSearchChange={(patch) =>
          void navigate({ search: (previous) => ({ ...previous, ...patch }) })
        }
        search={search}
      />
    </div>
  );
}
