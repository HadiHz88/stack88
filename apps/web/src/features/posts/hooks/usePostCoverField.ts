import { useMutation } from '@tanstack/react-query';
import { useRef, type ChangeEvent } from 'react';
import { useController, type UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { POST_COVER_MAX_BYTES } from '@stack88/schemas';

import { uploadCover } from '$/features/posts/api/post-covers.api';
import { POST_COVER_UPLOAD_MUTATION_KEY } from '$/features/posts/model/posts.constants';
import type { PostFormValues } from '$/features/posts/model/posts.types';
import {
  coverUploadErrorMessage,
  postFieldErrorMessage,
} from '$/features/posts/utils/post-form.utils';
import { useFieldErrors } from '$/shared/hooks/useFieldErrors';
import { useLocale } from '$/shared/hooks/useLocale';
import { formatMegabytes } from '$/shared/utils/image-file.utils';

// The file is sent as soon as it is chosen; saving the form only sends its key and description.
export function usePostCoverField(form: UseFormReturn<PostFormValues>) {
  const { t } = useTranslation('posts');
  const locale = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);
  const fieldError = useFieldErrors(form, (message) => postFieldErrorMessage(t, message, locale));
  const { field } = useController({ control: form.control, name: 'cover' });
  const maxSize = formatMegabytes(POST_COVER_MAX_BYTES, locale);
  const cover = field.value;

  // The description goes with the image: a new one needs its own.
  function setCover(next: PostFormValues['cover']) {
    field.onChange(next);
    form.setValue('coverAlt', '');
  }

  const upload = useMutation({
    mutationKey: POST_COVER_UPLOAD_MUTATION_KEY,
    mutationFn: uploadCover,
    onSuccess: ({ key, publicUrl }) => setCover({ key, url: publicUrl }),
  });

  function errorMessage(): string | null {
    if (upload.error !== null) {
      return coverUploadErrorMessage(t, upload.error, maxSize);
    }

    return fieldError('cover') ?? null;
  }

  function uploadLabel(): string {
    if (upload.isPending) {
      return t('form.cover.uploading');
    }

    return t(cover === null ? 'form.cover.upload' : 'form.cover.replace');
  }

  return {
    cover,
    inputRef,
    buttonRef: field.ref,
    hint: t('form.cover.hint', { size: maxSize }),
    openPicker: () => inputRef.current?.click(),
    onFileChange: (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      // Cleared so picking the same file again still fires a change.
      event.target.value = '';

      if (file) {
        upload.mutate(file);
      }
    },
    remove: () => {
      upload.reset();
      setCover(null);
      form.setFocus('cover');
    },
    isUploading: upload.isPending,
    uploadLabel: uploadLabel(),
    errorMessage: errorMessage(),
    altProps: form.register('coverAlt'),
    altError: fieldError('coverAlt'),
  };
}
