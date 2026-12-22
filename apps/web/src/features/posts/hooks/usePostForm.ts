import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { ApiError } from '@stack88/contracts/client';
import { ERROR_CODES, type Post } from '@stack88/schemas';
import { toast } from '@stack88/ui';

import { createPost, updatePost } from '$/features/posts/api/posts.api';
import { POSTS_QUERY_KEYS } from '$/features/posts/model/posts.constants';
import { postFormSchema } from '$/features/posts/model/posts.schema';
import type { PostFormValues } from '$/features/posts/model/posts.types';
import { postQueryOptions } from '$/features/posts/queries/posts.queries';
import { postFieldErrorMessage } from '$/features/posts/utils/post-form.utils';
import { toPostFormValues, toPostInput } from '$/features/posts/utils/posts.utils';
import { useFieldErrors } from '$/shared/hooks/useFieldErrors';
import { useLocale } from '$/shared/hooks/useLocale';
import { apiErrorMessage } from '$/shared/utils/error.utils';

function isTitleTaken(error: unknown): error is ApiError {
  return error instanceof ApiError && error.errorCode === ERROR_CODES.NAME_TAKEN;
}

export function usePostForm(post: Post | null) {
  const { t } = useTranslation('posts');
  const locale = useLocale();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const form = useForm<PostFormValues>({
    resolver: zodResolver(postFormSchema),
    defaultValues: toPostFormValues(post),
  });
  const fieldError = useFieldErrors(form, (message) => postFieldErrorMessage(t, message, locale));

  const { mutate, isPending, error } = useMutation({
    mutationFn: (values: PostFormValues) =>
      post === null ? createPost(toPostInput(values)) : updatePost(post.id, toPostInput(values)),
    onSuccess: async (saved) => {
      queryClient.setQueryData(postQueryOptions(saved.slug).queryKey, saved);
      await queryClient.invalidateQueries({ queryKey: POSTS_QUERY_KEYS.LIST });
      toast.success(t(post === null ? 'form.created' : 'form.updated'));
      await navigate({ to: '/posts/view/$slug', params: { slug: saved.slug } });
    },
    onError: (failure) => {
      if (isTitleTaken(failure)) {
        form.setError('title', { message: failure.message }, { shouldFocus: true });
      }
    },
  });

  return {
    control: form.control,
    register: form.register,
    onSubmit: form.handleSubmit((values) => mutate(values)),
    fieldErrors: { title: fieldError('title'), body: fieldError('body') },
    isPending,
    errorMessage:
      error === null || isTitleTaken(error)
        ? null
        : apiErrorMessage(error, t('errors.unexpected', { ns: 'common' })),
  };
}
