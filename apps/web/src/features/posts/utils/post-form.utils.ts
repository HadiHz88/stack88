import type { TFunction } from 'i18next';

import {
  POST_BODY_MAX_LENGTH,
  POST_TITLE_MAX_LENGTH,
  type CategorySummary,
} from '@stack88/schemas';

import { POST_VALIDATION_KEYS } from '$/features/posts/model/posts.constants';
import type { PostValidationKey } from '$/features/posts/model/posts.types';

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

// The API lists one page of categories; the post's own stay on offer even when they are not on it.
export function categoryOptions(
  listed: readonly CategorySummary[],
  current: readonly CategorySummary[],
): CategorySummary[] {
  const ids = new Set(listed.map((category) => category.id));

  return [...listed, ...current.filter((category) => !ids.has(category.id))];
}

export function toggleCategory(ids: readonly string[], id: string, isChecked: boolean): string[] {
  const others = ids.filter((other) => other !== id);

  return isChecked ? [...others, id] : others;
}
