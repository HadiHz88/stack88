import { useSuspenseQuery } from '@tanstack/react-query';

import { PostForm } from '$/features/posts/components/PostForm';
import { postQueryOptions } from '$/features/posts/queries/posts.queries';

type Props = {
  slug: string;
};

export function PostEditor({ slug }: Props) {
  const { data: post } = useSuspenseQuery(postQueryOptions(slug));

  return <PostForm post={post} />;
}
