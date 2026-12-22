import type { Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { POST_CATEGORIES_MAX, type CategorySummary } from '@stack88/schemas';
import { Checkbox, Spinner, Text } from '@stack88/ui';

import { usePostCategoriesField } from '$/features/posts/hooks/usePostCategoriesField';
import type { PostFormValues } from '$/features/posts/model/posts.types';

type Props = {
  control: Control<PostFormValues>;
  current: readonly CategorySummary[];
};

export function PostCategoriesField({ control, current }: Props) {
  const { t } = useTranslation('posts');
  const { options, isPending, isError, toggle } = usePostCategoriesField(control, current);

  function hint(): string {
    if (isError) {
      return t('form.categoriesError');
    }

    return options.length === 0
      ? t('form.noCategories')
      : t('form.categoriesHint', { max: POST_CATEGORIES_MAX });
  }

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-ink">{t('form.categories')}</legend>
      <div className="flex max-h-48 flex-wrap gap-x-5 gap-y-2.5 overflow-y-auto p-1">
        {options.map((option) => (
          <label className="flex items-center gap-2 text-sm text-ink" key={option.id}>
            <Checkbox
              checked={option.isChecked}
              disabled={option.isDisabled}
              onCheckedChange={(isChecked) => toggle(option.id, isChecked)}
            />
            {option.name}
          </label>
        ))}
      </div>
      {isPending ? <Spinner size="sm" /> : <Text variant="caption">{hint()}</Text>}
    </fieldset>
  );
}
