import { zodResolver } from '@hookform/resolvers/zod';
import { useIsMutating, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { ApiError } from '@stack88/contracts/client';
import { ERROR_CODES, type Post } from '@stack88/schemas';
import { toast } from '@stack88/ui';

import { createPost, updatePost } from '$/features/posts/api/posts.api';
import {
  POST_COVER_UPLOAD_MUTATION_KEY,
  POSTS_QUERY_KEYS,
} from '$/features/posts/model/posts.constants';
import { postFormSchema } from '$/features/posts/model/posts.schema';
import type { PostFormValues } from '$/features/posts/model/posts.types';
import { postQueryOptions } from '$/features/posts/queries/posts.queries';
import { postFieldErrorMessage } from '$/features/posts/utils/post-form.utils';
import { toPostFormValues, toPostInput } from '$/features/posts/utils/posts.utils';
import { useFieldErrors } from '$/shared/hooks/useFieldErrors';
import { useLocale } from '$/shared/hooks/useLocale';
import { apiErrorMessage } from '$/shared/utils/error.utils';

// The field an API error is about, or undefined when it is about the whole form.
function fieldOfError(error: unknown): 'title' | 'cover' | undefined {
  const errorCode = error instanceof ApiError ? error.errorCode : undefined;

  if (errorCode === ERROR_CODES.NAME_TAKEN) {
    return 'title';
  }

  return errorCode === ERROR_CODES.COVER_NOT_FOUND ? 'cover' : undefined;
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
  const isUploadingCover = useIsMutating({ mutationKey: POST_COVER_UPLOAD_MUTATION_KEY }) > 0;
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
      const field = fieldOfError(failure);

      if (field !== undefined) {
        form.setError(field, { message: failure.message }, { shouldFocus: true });
      }
    },
  });

  return {
    form,
    onSubmit: form.handleSubmit((values) => mutate(values)),
    fieldErrors: { title: fieldError('title'), body: fieldError('body') },
    isUploadingCover,
    isPending,
    errorMessage:
      error === null || fieldOfError(error) !== undefined
        ? null
        : apiErrorMessage(error, t('errors.unexpected', { ns: 'common' })),
  };
}
