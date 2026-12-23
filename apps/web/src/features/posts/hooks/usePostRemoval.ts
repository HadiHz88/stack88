import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { Post } from '@stack88/schemas';
import { toast } from '@stack88/ui';

import { deletePost } from '$/features/posts/api/posts.api';
import { POSTS_QUERY_KEYS } from '$/features/posts/model/posts.constants';
import { postQueryOptions } from '$/features/posts/queries/posts.queries';
import { apiErrorMessage } from '$/shared/utils/error.utils';

export function usePostRemoval(post: Post) {
  const { t } = useTranslation('posts');
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [isConfirmOpen, setConfirmOpen] = useState(false);

  const { mutate, isPending } = useMutation({
    mutationFn: () => deletePost(post.id),
    onSuccess: async () => {
      // Marked stale, not refetched: this page still shows the post until the navigation lands.
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: postQueryOptions(post.slug).queryKey,
          refetchType: 'none',
        }),
        queryClient.invalidateQueries({ queryKey: POSTS_QUERY_KEYS.LIST }),
      ]);
      toast.success(t('remove.success'));
      await navigate({ to: '/posts', replace: true });
    },
    onError: (error) => {
      setConfirmOpen(false);
      toast.error(apiErrorMessage(error, t('errors.unexpected', { ns: 'common' })));
    },
  });

  return { isConfirmOpen, setConfirmOpen, isRemoving: isPending, confirmRemove: () => mutate() };
}
