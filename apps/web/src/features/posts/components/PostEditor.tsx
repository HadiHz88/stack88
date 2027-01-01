import { useSuspenseQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { Callout, Card } from '@stack88/ui';

import { PostForm } from '$/features/posts/components/PostForm';
import type { PostViewer } from '$/features/posts/model/posts.types';
import { postQueryOptions } from '$/features/posts/queries/posts.queries';
import { canEditPost } from '$/features/posts/utils/posts.utils';

type Props = {
  slug: string;
  viewer: PostViewer;
};

export function PostEditor({ slug, viewer }: Props) {
  const { t } = useTranslation('posts');
  const { data: post } = useSuspenseQuery(postQueryOptions(slug));

  if (!canEditPost(post, viewer)) {
    return (
      <Card>
        <Callout variant="danger">{t('form.notAllowed')}</Callout>
      </Card>
    );
  }

  return <PostForm post={post} />;
}
