import { useQuery } from '@tanstack/react-query';
import { useController, type Control } from 'react-hook-form';

import { POST_CATEGORIES_MAX, type CategorySummary } from '@stack88/schemas';

import type { PostFormValues } from '$/features/posts/model/posts.types';
import { postCategoriesQueryOptions } from '$/features/posts/queries/posts.queries';
import { categoryOptions, toggleCategory } from '$/features/posts/utils/post-form.utils';

export function usePostCategoriesField(
  control: Control<PostFormValues>,
  current: readonly CategorySummary[],
) {
  const { data, isPending, error } = useQuery(postCategoriesQueryOptions);
  const { field } = useController({ control, name: 'categoryIds' });
  const isFull = field.value.length >= POST_CATEGORIES_MAX;

  return {
    isPending,
    isError: error !== null,
    options: categoryOptions(data?.items ?? [], current).map(({ id, name }) => {
      const isChecked = field.value.includes(id);

      return { id, name, isChecked, isDisabled: isFull && !isChecked };
    }),
    toggle: (id: string, isChecked: boolean) =>
      field.onChange(toggleCategory(field.value, id, isChecked)),
  };
}
