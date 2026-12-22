import type { TFunction } from 'i18next';

import { ApiError } from '@stack88/contracts/client';
import {
  POST_BODY_MAX_LENGTH,
  POST_COVER_ALT_MAX_LENGTH,
  POST_TITLE_MAX_LENGTH,
} from '@stack88/schemas';
import type { ComboboxOption } from '@stack88/ui';

import { POST_VALIDATION_KEYS } from '$/features/posts/model/posts.constants';
import type { PostFormCategory, PostValidationKey } from '$/features/posts/model/posts.types';
import { ImageFileError } from '$/shared/utils/image-file.error';

const VALIDATION_KEYS: ReadonlySet<string> = new Set<PostValidationKey>(
  Object.values(POST_VALIDATION_KEYS),
);

const MAX_LENGTHS: Partial<Record<PostValidationKey, number>> = {
  [POST_VALIDATION_KEYS.TITLE_MAX]: POST_TITLE_MAX_LENGTH,
  [POST_VALIDATION_KEYS.BODY_MAX]: POST_BODY_MAX_LENGTH,
  [POST_VALIDATION_KEYS.COVER_ALT_MAX]: POST_COVER_ALT_MAX_LENGTH,
};

function isValidationKey(message: string): message is PostValidationKey {
  return VALIDATION_KEYS.has(message);
}

// Anything but a validation key is the API's own message, already in the reader's language.
export function postFieldErrorMessage(
  t: TFunction<'posts'>,
  message: string | undefined,
  locale: string,
): string | undefined {
  if (message === undefined || !isValidationKey(message)) {
    return message;
  }

  return t(message, { max: new Intl.NumberFormat(locale).format(MAX_LENGTHS[message] ?? 0) });
}

// `size` is the cap already formatted for the reader's locale.
export function coverUploadErrorMessage(t: TFunction<'posts'>, cause: Error, size: string): string {
  if (cause instanceof ImageFileError) {
    return cause.problem === 'type'
      ? t('form.cover.errors.type')
      : t('form.cover.errors.size', { size });
  }

  return cause instanceof ApiError ? cause.message : t('form.cover.errors.upload');
}

export function toCategoryOption({ id, name }: PostFormCategory): ComboboxOption {
  return { value: id, label: name };
}

export function toFormCategory({ value, label }: ComboboxOption): PostFormCategory {
  return { id: value, name: label };
}
