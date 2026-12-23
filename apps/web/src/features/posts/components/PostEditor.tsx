import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { Callout, Card } from '@stack88/ui';

import { PostForm } from '$/features/posts/components/PostForm';
import type { PostViewer } from '$/features/posts/model/posts.types';
import { postQueryOptions } from '$/features/posts/queries/posts.queries';
import { canEditPost } from '$/features/posts/utils/posts.utils';
import { LoadingCard } from '$/shared/components/LoadingCard';
import { apiErrorMessage } from '$/shared/utils/error.utils';

type Props = {
  slug: string;
  viewer: PostViewer;
};

export function PostEditor({ slug, viewer }: Props) {
  const { t } = useTranslation('posts');
  const { data: post, isPending, error } = useQuery(postQueryOptions(slug));

  if (isPending) {
    return <LoadingCard />;
  }

  if (error !== null || !canEditPost(post, viewer)) {
    return (
      <Card>
        <Callout variant="danger">
          {error === null ? t('form.notAllowed') : apiErrorMessage(error, t('view.loadError'))}
        </Callout>
      </Card>
    );
  }

  return <PostForm post={post} />;
}
