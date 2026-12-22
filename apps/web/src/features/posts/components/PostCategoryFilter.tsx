import { useTranslation } from 'react-i18next';

import { FilterCombobox } from '@stack88/ui';

import { useCategoryFilter } from '$/features/posts/hooks/useCategoryFilter';
import type { PostsSearch } from '$/features/posts/model/posts.types';

type Props = {
  search: PostsSearch;
  onSearchChange: (patch: PostsSearch) => void;
};

export function PostCategoryFilter({ search, onSearchChange }: Props) {
  const { t } = useTranslation('posts');
  const { t: tCommon } = useTranslation();
  const {
    isSearching,
    onSearchChange: onCategorySearchChange,
    ...filter
  } = useCategoryFilter(search, onSearchChange);

  return (
    <FilterCombobox
      {...filter}
      allLabel={tCommon('table.filterAll')}
      label={t('filters.category')}
      loading={isSearching}
      onSearchChange={onCategorySearchChange}
      searchPlaceholder={t('form.categoriesPlaceholder')}
    />
  );
}
