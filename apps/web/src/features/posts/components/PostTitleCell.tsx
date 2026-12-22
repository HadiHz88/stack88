import { Link } from '@tanstack/react-router';

import type { PostSummary } from '@stack88/schemas';
import { linkVariants } from '@stack88/ui';

import { PostStatusBadge } from '$/features/posts/components/PostStatusBadge';

type Props = {
  post: PostSummary;
};

export function PostTitleCell({ post }: Props) {
  return (
    <div className="flex items-center gap-2">
      <Link
        className={linkVariants({ className: 'block truncate' })}
        params={{ slug: post.slug }}
        to="/posts/view/$slug"
      >
        <bdi>{post.title}</bdi>
      </Link>
      <PostStatusBadge status={post.status} />
    </div>
  );
}
