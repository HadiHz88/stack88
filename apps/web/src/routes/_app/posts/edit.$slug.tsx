import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { PostBreadcrumbs } from '$/features/posts/components/PostBreadcrumbs';
import { PostEditor } from '$/features/posts/components/PostEditor';
import {
  categorySearchQueryOptions,
  postQueryOptions,
} from '$/features/posts/queries/posts.queries';
import { i18n } from '$/lib/i18n/i18n';
import { prefetchQueryQuietly, queryOrNotFound } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';
import { PageHeader } from '$/shared/components/layout/PageHeader';

export const Route = createFileRoute('/_app/posts/edit/$slug')({
  head: () => pageTitle(i18n.t('form.editTitle', { ns: 'posts' })),
  loader: ({ context, params }) =>
    Promise.all([
      queryOrNotFound(context.queryClient, postQueryOptions(params.slug)),
      prefetchQueryQuietly(context.queryClient, categorySearchQueryOptions('')),
    ]),
  component: EditPostPage,
});

function EditPostPage() {
  const { t } = useTranslation('posts');
  const { slug } = Route.useParams();
  const { session } = Route.useRouteContext();

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader
        breadcrumbs={<PostBreadcrumbs current={t('form.editTitle')} slug={slug} />}
        description={t('form.subtitle')}
        title={t('form.editTitle')}
      />
      <PostEditor key={slug} slug={slug} viewer={session.user} />
    </div>
  );
}
