import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { POST_DRAFT, POST_PUBLISHED, type Post } from '@stack88/schemas';
import { toast } from '@stack88/ui';

import { updatePost } from '$/features/posts/api/posts.api';
import { POSTS_QUERY_KEYS } from '$/features/posts/model/posts.constants';
import { postQueryOptions } from '$/features/posts/queries/posts.queries';
import { apiErrorMessage } from '$/shared/utils/error.utils';

export function usePostPublishing(post: Post) {
  const { t } = useTranslation('posts');
  const queryClient = useQueryClient();

  const { mutate, isPending, variables } = useMutation({
    mutationFn: (isPublished: boolean) =>
      updatePost(post.id, { status: isPublished ? POST_PUBLISHED : POST_DRAFT }),
    onSuccess: async (saved) => {
      queryClient.setQueryData(postQueryOptions(saved.slug).queryKey, saved);
      toast.success(t(saved.status === POST_PUBLISHED ? 'publishing.on' : 'publishing.off'));
      await queryClient.invalidateQueries({ queryKey: POSTS_QUERY_KEYS.LIST });
    },
    onError: (error) => {
      toast.error(apiErrorMessage(error, t('errors.unexpected', { ns: 'common' })));
    },
  });

  return {
    isPublished: isPending ? variables : post.status === POST_PUBLISHED,
    isSaving: isPending,
    setPublished: (isPublished: boolean) => mutate(isPublished),
  };
}
