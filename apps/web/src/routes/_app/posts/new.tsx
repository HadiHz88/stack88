import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { PostForm } from '$/features/posts/components/PostForm';
import { PostsBreadcrumbs } from '$/features/posts/components/PostsBreadcrumbs';
import { categorySearchQueryOptions } from '$/features/posts/queries/posts.queries';
import { i18n } from '$/lib/i18n/i18n';
import { prefetchQueryQuietly } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';
import { PageHeader } from '$/shared/components/layout/PageHeader';

export const Route = createFileRoute('/_app/posts/new')({
  head: () => pageTitle(i18n.t('form.newTitle', { ns: 'posts' })),
  loader: ({ context }) =>
    prefetchQueryQuietly(context.queryClient, categorySearchQueryOptions('')),
  component: NewPostPage,
});

function NewPostPage() {
  const { t } = useTranslation('posts');

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader
        breadcrumbs={<PostsBreadcrumbs current={t('form.newTitle')} />}
        description={t('form.subtitle')}
        title={t('form.newTitle')}
      />
      <PostForm post={null} />
    </div>
  );
}
