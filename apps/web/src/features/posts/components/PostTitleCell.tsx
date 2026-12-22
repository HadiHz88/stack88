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
        className={linkVariants({ className: 'inline-block max-w-full truncate' })}
        dir="auto"
        params={{ slug: post.slug }}
        to="/posts/view/$slug"
      >
        {post.title}
      </Link>
      <PostStatusBadge status={post.status} />
      {post.cover === null ? null : (
        <img
          alt=""
          className="ms-auto aspect-video h-9 shrink-0 rounded-sm bg-surface-subtle object-cover max-sm:hidden"
          decoding="async"
          loading="lazy"
          src={post.cover.url}
        />
      )}
    </div>
  );
}
