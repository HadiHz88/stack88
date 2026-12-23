import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { Callout, Card, Text } from '@stack88/ui';

import { PostActions } from '$/features/posts/components/PostActions';
import { PostArticleMeta } from '$/features/posts/components/PostArticleMeta';
import { PostCoverImage } from '$/features/posts/components/PostCoverImage';
import { PostPublishSwitch } from '$/features/posts/components/PostPublishSwitch';
import type { PostViewer } from '$/features/posts/model/posts.types';
import { postQueryOptions } from '$/features/posts/queries/posts.queries';
import { canEditPost, isPostAuthor } from '$/features/posts/utils/posts.utils';
import { LoadingCard } from '$/shared/components/LoadingCard';
import { apiErrorMessage } from '$/shared/utils/error.utils';

type Props = {
  slug: string;
  viewer: PostViewer;
};

export function PostArticle({ slug, viewer }: Props) {
  const { t } = useTranslation('posts');
  const { data: post, isPending, error } = useQuery(postQueryOptions(slug));

  if (isPending) {
    return <LoadingCard />;
  }

  if (error !== null) {
    return (
      <Card>
        <Callout variant="danger">{apiErrorMessage(error, t('view.loadError'))}</Callout>
      </Card>
    );
  }

  return (
    <article className="space-y-8">
      <header className="space-y-4">
        <Text
          className="wrap-anywhere"
          dir="auto"
          render={(props) => <h1 {...props}>{props.children}</h1>}
          variant="title"
        >
          {post.title}
        </Text>
        <PostArticleMeta post={post} />
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 empty:hidden">
          {canEditPost(post, viewer) ? <PostActions post={post} /> : null}
          {isPostAuthor(post, viewer) ? <PostPublishSwitch post={post} /> : null}
        </div>
      </header>
      {post.cover === null ? null : <PostCoverImage alt={post.cover.alt} url={post.cover.url} />}
      {post.body === '' ? (
        <Text tone="muted">{t('view.noBody')}</Text>
      ) : (
        <Text className="leading-relaxed wrap-anywhere whitespace-pre-line" dir="auto">
          {post.body}
        </Text>
      )}
    </article>
  );
}
