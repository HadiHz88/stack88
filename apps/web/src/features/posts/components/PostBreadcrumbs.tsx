import { useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';

import { BreadcrumbItem, breadcrumbLinkVariants } from '@stack88/ui';

import { PostsBreadcrumbs } from '$/features/posts/components/PostsBreadcrumbs';
import { postQueryOptions } from '$/features/posts/queries/posts.queries';

type Props = {
  slug: string;
  current?: string;
};

export function PostBreadcrumbs({ slug, current }: Props) {
  const { data: post } = useSuspenseQuery(postQueryOptions(slug));

  if (current === undefined) {
    return <PostsBreadcrumbs current={post.title} />;
  }

  return (
    <PostsBreadcrumbs current={current}>
      <BreadcrumbItem>
        <Link
          className={breadcrumbLinkVariants()}
          dir="auto"
          params={{ slug }}
          to="/posts/view/$slug"
        >
          {post.title}
        </Link>
      </BreadcrumbItem>
    </PostsBreadcrumbs>
  );
}
