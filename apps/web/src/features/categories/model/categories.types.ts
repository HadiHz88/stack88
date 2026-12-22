import type { categoriesContract, EndpointQuery } from '@stack88/contracts';

import type { CATEGORY_VALIDATION_KEYS } from '$/features/categories/model/categories.constants';

export type CategoriesListQuery = EndpointQuery<typeof categoriesContract.list>;

export type CategoryValidationKey =
  (typeof CATEGORY_VALIDATION_KEYS)[keyof typeof CATEGORY_VALIDATION_KEYS];
