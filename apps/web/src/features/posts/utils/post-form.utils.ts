import type { TFunction } from 'i18next';

import { POST_BODY_MAX_LENGTH, POST_TITLE_MAX_LENGTH } from '@stack88/schemas';
import type { ComboboxOption } from '@stack88/ui';

import { POST_VALIDATION_KEYS } from '$/features/posts/model/posts.constants';
import type { PostFormCategory, PostValidationKey } from '$/features/posts/model/posts.types';

const VALIDATION_KEYS: ReadonlySet<string> = new Set<PostValidationKey>(
  Object.values(POST_VALIDATION_KEYS),
);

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

  const max =
    message === POST_VALIDATION_KEYS.BODY_MAX ? POST_BODY_MAX_LENGTH : POST_TITLE_MAX_LENGTH;

  return t(message, { max: new Intl.NumberFormat(locale).format(max) });
}

export function toCategoryOption({ id, name }: PostFormCategory): ComboboxOption {
  return { value: id, label: name };
}

export function toFormCategory({ value, label }: ComboboxOption): PostFormCategory {
  return { id: value, name: label };
}
