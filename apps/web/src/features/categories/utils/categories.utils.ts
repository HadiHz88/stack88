import type { TFunction } from 'i18next';

import type { TableSearch } from '@stack88/table';

import { CATEGORY_VALIDATION_KEYS } from '$/features/categories/model/categories.constants';
import { categoriesSortSchema } from '$/features/categories/model/categories.schema';
import type {
  CategoriesListQuery,
  CategoryValidationKey,
} from '$/features/categories/model/categories.types';

const VALIDATION_KEYS: ReadonlySet<string> = new Set<CategoryValidationKey>(
  Object.values(CATEGORY_VALIDATION_KEYS),
);

function isValidationKey(message: string): message is CategoryValidationKey {
  return VALIDATION_KEYS.has(message);
}

export function categoriesListQuery(search: TableSearch): CategoriesListQuery {
  return {
    page: search.page,
    pageSize: search.pageSize,
    q: search.q,
    sort: categoriesSortSchema.parse(search.sort),
  };
}

// Anything but a validation key is the API's own message, already in the reader's language.
export function categoryFieldErrorMessage(
  t: TFunction<'posts'>,
  message: string | undefined,
  max: string,
): string | undefined {
  return message !== undefined && isValidationKey(message) ? t(message, { max }) : message;
}
