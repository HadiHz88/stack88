import { useController, type Control } from 'react-hook-form';

import type { ComboboxOption } from '@stack88/ui';

import { useCategorySearch } from '$/features/posts/hooks/useCategorySearch';
import type { PostFormValues } from '$/features/posts/model/posts.types';
import { toCategoryOption, toFormCategory } from '$/features/posts/utils/post-form.utils';

export function usePostCategoriesField(control: Control<PostFormValues>) {
  const { categories, ...search } = useCategorySearch();
  const { field } = useController({ control, name: 'categories' });

  return {
    ...search,
    value: field.value.map(toCategoryOption),
    options: categories.map(toCategoryOption),
    onValueChange: (next: ComboboxOption[]) => field.onChange(next.map(toFormCategory)),
  };
}
