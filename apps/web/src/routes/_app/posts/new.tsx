import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Text } from '@stack88/ui';

import { PostForm } from '$/features/posts/components/PostForm';
import { categorySearchQueryOptions } from '$/features/posts/queries/posts.queries';
import { i18n } from '$/lib/i18n/i18n';
import { prefetchQueryQuietly } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';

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
      <header className="space-y-2">
        <Text render={(props) => <h1 {...props}>{props.children}</h1>} variant="title">
          {t('form.newTitle')}
        </Text>
        <Text tone="muted" variant="body">
          {t('form.subtitle')}
        </Text>
      </header>
      <PostForm post={null} />
    </div>
  );
}
