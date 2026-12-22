import { useTranslation } from 'react-i18next';

import type { Category } from '@stack88/schemas';
import { Button, Callout, DialogActions, DialogClose, FormField } from '@stack88/ui';

import { useCategoryForm } from '$/features/categories/hooks/useCategoryForm';

type Props = {
  category: Category | null;
  onSaved: () => void;
};

export function CategoryForm({ category, onSaved }: Props) {
  const { t } = useTranslation('posts');
  const { t: tCommon } = useTranslation();
  const { register, onSubmit, fieldErrors, isPending, errorMessage } = useCategoryForm(
    category,
    onSaved,
  );

  return (
    <form className="space-y-4" noValidate onSubmit={(event) => void onSubmit(event)}>
      <FormField
        {...register('name')}
        autoComplete="off"
        error={fieldErrors.name}
        label={t('categories.form.name')}
      />
      {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}
      <DialogActions>
        <DialogClose disabled={isPending}>{tCommon('cancel')}</DialogClose>
        <Button loading={isPending} type="submit">
          {t(category === null ? 'categories.form.create' : 'categories.form.save')}
        </Button>
      </DialogActions>
    </form>
  );
}
