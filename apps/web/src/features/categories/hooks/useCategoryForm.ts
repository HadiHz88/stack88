import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { ApiError } from '@stack88/contracts/client';
import {
  CATEGORY_NAME_MAX_LENGTH,
  ERROR_CODES,
  type Category,
  type SaveCategoryInput,
} from '@stack88/schemas';

import { createCategory, renameCategory } from '$/features/categories/api/categories.api';
import { useApplyCategoryChange } from '$/features/categories/hooks/useApplyCategoryChange';
import { categoryFormSchema } from '$/features/categories/model/categories.schema';
import { categoryFieldErrorMessage } from '$/features/categories/utils/categories.utils';
import { useFieldErrors } from '$/shared/hooks/useFieldErrors';
import { useLocale } from '$/shared/hooks/useLocale';
import { apiErrorMessage } from '$/shared/utils/error.utils';

export function useCategoryForm(category: Category | null, onSaved: () => void) {
  const { t } = useTranslation('posts');
  const locale = useLocale();
  const applyChange = useApplyCategoryChange();
  const form = useForm<SaveCategoryInput>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: { name: category?.name ?? '' },
  });
  const maxLength = new Intl.NumberFormat(locale).format(CATEGORY_NAME_MAX_LENGTH);
  const fieldError = useFieldErrors(form, (message) =>
    categoryFieldErrorMessage(t, message, maxLength),
  );

  const { mutate, isPending, error } = useMutation({
    mutationFn: (input: SaveCategoryInput) =>
      category === null ? createCategory(input) : renameCategory(category.id, input),
    onSuccess: async () => {
      await applyChange(
        t(category === null ? 'categories.form.created' : 'categories.form.renamed'),
      );
      onSaved();
    },
    onError: (failure) => {
      if (isNameTaken(failure)) {
        form.setError('name', { message: failure.message }, { shouldFocus: true });
      }
    },
  });

  return {
    register: form.register,
    onSubmit: form.handleSubmit((data) => mutate(data)),
    fieldErrors: { name: fieldError('name') },
    isPending,
    errorMessage:
      error === null || isNameTaken(error)
        ? null
        : apiErrorMessage(error, t('errors.unexpected', { ns: 'common' })),
  };
}

function isNameTaken(error: unknown): error is ApiError {
  return error instanceof ApiError && error.errorCode === ERROR_CODES.NAME_TAKEN;
}
