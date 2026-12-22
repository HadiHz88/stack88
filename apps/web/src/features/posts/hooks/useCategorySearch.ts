import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useDebouncedValue } from '$/features/posts/hooks/useDebouncedValue';
import { CATEGORY_SEARCH_DEBOUNCE_MS } from '$/features/posts/model/posts.constants';
import { categorySearchQueryOptions } from '$/features/posts/queries/posts.queries';

export function useCategorySearch() {
  const { t } = useTranslation('posts');
  const [typed, setTyped] = useState('');
  const search = useDebouncedValue(typed.trim(), CATEGORY_SEARCH_DEBOUNCE_MS);
  const { data, error, isPending, isPlaceholderData } = useQuery(
    categorySearchQueryOptions(search),
  );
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
    categories: data?.items ?? [],
    isSearching,
    emptyMessage: emptyMessage(),
    onSearchChange: setTyped,
  };
}
