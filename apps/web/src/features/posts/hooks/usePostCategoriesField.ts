import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useController, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import type { ComboboxOption } from '@stack88/ui';

import { useDebouncedValue } from '$/features/posts/hooks/useDebouncedValue';
import { CATEGORY_SEARCH_DEBOUNCE_MS } from '$/features/posts/model/posts.constants';
import type { PostFormValues } from '$/features/posts/model/posts.types';
import { categorySearchQueryOptions } from '$/features/posts/queries/posts.queries';
import { toCategoryOption, toFormCategory } from '$/features/posts/utils/post-form.utils';

export function usePostCategoriesField(control: Control<PostFormValues>) {
  const { t } = useTranslation('posts');
  const [typed, setTyped] = useState('');
  const search = useDebouncedValue(typed.trim(), CATEGORY_SEARCH_DEBOUNCE_MS);
  const { data, error, isPending, isPlaceholderData } = useQuery(
    categorySearchQueryOptions(search),
  );
  const { field } = useController({ control, name: 'categories' });
  const isSearching = isPending || isPlaceholderData || search !== typed.trim();

  function emptyMessage(): string {
    if (isSearching) {
      return t('form.categoriesSearching');
    }

    if (error !== null) {
      return t('form.categoriesError');
    }

    return search === '' ? t('form.noCategories') : t('form.noCategoryMatches');
  }

  return {
    value: field.value.map(toCategoryOption),
    options: (data?.items ?? []).map(toCategoryOption),
    isSearching,
    emptyMessage: emptyMessage(),
    onSearchChange: setTyped,
    onValueChange: (next: ComboboxOption[]) => field.onChange(next.map(toFormCategory)),
  };
}
