import type { Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { POST_CATEGORIES_MAX } from '@stack88/schemas';
import { ComboboxField } from '@stack88/ui';

import { usePostCategoriesField } from '$/features/posts/hooks/usePostCategoriesField';
import type { PostFormValues } from '$/features/posts/model/posts.types';

type Props = {
  control: Control<PostFormValues>;
};

export function PostCategoriesField({ control }: Props) {
  const { t } = useTranslation('posts');
  const { isSearching, ...combobox } = usePostCategoriesField(control);

  return (
    <ComboboxField
      {...combobox}
      description={t('form.categoriesHint', { max: POST_CATEGORIES_MAX })}
      label={t('form.categories')}
      loading={isSearching}
      max={POST_CATEGORIES_MAX}
      placeholder={t('form.categoriesPlaceholder')}
      removeLabel={(name) => t('form.removeCategory', { name })}
    />
  );
}
