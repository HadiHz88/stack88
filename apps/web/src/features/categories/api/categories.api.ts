import { categoriesContract } from '@stack88/contracts';
import type { Category, CategoryPage, SaveCategoryInput } from '@stack88/schemas';

import type { CategoriesListQuery } from '$/features/categories/model/categories.types';
import { callEndpoint } from '$/lib/api-client';

export function listCategories(
  query: CategoriesListQuery,
  signal?: AbortSignal,
): Promise<CategoryPage> {
  return callEndpoint(categoriesContract.list, { query, signal });
}

export function createCategory(body: SaveCategoryInput): Promise<Category> {
  return callEndpoint(categoriesContract.create, { body });
}

export function renameCategory(id: string, body: SaveCategoryInput): Promise<Category> {
  return callEndpoint(categoriesContract.rename, { params: { id }, body });
}

export function deleteCategory(id: string): Promise<Category> {
  return callEndpoint(categoriesContract.remove, { params: { id } });
}
