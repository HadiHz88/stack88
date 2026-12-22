import { useTranslation } from 'react-i18next';

import { POST_DRAFT, type PostSummary } from '@stack88/schemas';
import { Badge } from '@stack88/ui';

import { isPostScheduled } from '$/features/posts/utils/posts.utils';

type Props = {
  post: Pick<PostSummary, 'status' | 'publishAt'>;
};

export function PostStatusBadge({ post }: Props) {
  const { t } = useTranslation('posts');

  if (isPostScheduled(post)) {
    return <Badge variant="accent">{t('status.scheduled')}</Badge>;
  }

  return post.status === POST_DRAFT ? <Badge variant="warning">{t('status.draft')}</Badge> : null;
}
