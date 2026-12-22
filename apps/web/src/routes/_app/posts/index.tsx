import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ADMIN_ROLE } from '@stack88/schemas';
import { buttonVariants, Text } from '@stack88/ui';
import { PencilSimpleLineIcon, TagIcon } from '@stack88/ui/icons';

import { PostsCard } from '$/features/posts/components/PostsCard';
import { postsSearchSchema } from '$/features/posts/model/posts.schema';
import {
  postCategoriesQueryOptions,
  postsQueryOptions,
} from '$/features/posts/queries/posts.queries';
import { i18n } from '$/lib/i18n/i18n';
import { prefetchQueryQuietly } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';

export const Route = createFileRoute('/_app/posts/')({
  validateSearch: postsSearchSchema,
  loaderDeps: ({ search }) => search,
  head: () => pageTitle(i18n.t('posts')),
  loader: ({ context, deps }) =>
    Promise.all([
      prefetchQueryQuietly(context.queryClient, postsQueryOptions(deps)),
      prefetchQueryQuietly(context.queryClient, postCategoriesQueryOptions),
    ]),
  component: PostsPage,
});

function PostsPage() {
  const { t } = useTranslation('posts');
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { session } = Route.useRouteContext();

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <Text render={(props) => <h1 {...props}>{props.children}</h1>} variant="title">
            {t('title')}
          </Text>
          <Text tone="muted" variant="body">
            {t('subtitle')}
          </Text>
        </div>
        <div className="flex gap-2">
          {session.user.role === ADMIN_ROLE ? (
            <Link className={buttonVariants({ variant: 'outline' })} to="/posts/categories">
              <TagIcon aria-hidden="true" className="size-4" />
              {t('manageCategories')}
            </Link>
          ) : null}
          <Link className={buttonVariants()} to="/posts/new">
            <PencilSimpleLineIcon aria-hidden="true" className="size-4" />
            {t('new')}
          </Link>
        </div>
      </header>

      <PostsCard
        onSearchChange={(patch) =>
          void navigate({ search: (previous) => ({ ...previous, ...patch }) })
        }
        search={search}
      />
    </div>
  );
}
