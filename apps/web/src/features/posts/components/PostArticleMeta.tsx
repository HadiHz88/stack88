import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import type { Post } from '@stack88/schemas';
import { Badge, linkVariants, Text } from '@stack88/ui';

import { PostStatusBadge } from '$/features/posts/components/PostStatusBadge';
import { isPostScheduled } from '$/features/posts/utils/posts.utils';
import { formatPublishDate } from '$/features/posts/utils/publish-date.utils';
import { useLocale } from '$/shared/hooks/useLocale';
import { formatLongDate } from '$/shared/utils/date.utils';

type Props = {
  post: Post;
};

export function PostArticleMeta({ post }: Props) {
  const { t } = useTranslation('posts');
  const locale = useLocale();

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <Text className="text-sm" tone="muted">
        {t('view.byline', {
          name: post.author.name,
          date: formatLongDate(post.createdAt, locale),
        })}
      </Text>
      <PostStatusBadge post={post} />
      {isPostScheduled(post) ? (
        <Text className="text-sm" tone="muted">
          {t('view.scheduledFor', { date: formatPublishDate(post.publishAt, locale) })}
        </Text>
      ) : null}
      {post.categories.map((category) => (
        <Link
          className={linkVariants()}
          key={category.id}
          search={{ category: category.slug }}
          to="/posts"
        >
          <Badge variant="accent">{category.name}</Badge>
        </Link>
      ))}
    </div>
  );
}
