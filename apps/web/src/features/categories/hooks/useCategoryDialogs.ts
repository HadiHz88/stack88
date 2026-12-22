import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { Category } from '@stack88/schemas';
import { toast } from '@stack88/ui';

import { deleteCategory } from '$/features/categories/api/categories.api';
import { useApplyCategoryChange } from '$/features/categories/hooks/useApplyCategoryChange';
import { apiErrorMessage } from '$/shared/utils/error.utils';

export function useCategoryDialogs() {
  const { t } = useTranslation('posts');
  const applyChange = useApplyCategoryChange();
  // The category outlives the open state so a dialog keeps its text while it fades out.
  const [category, setCategory] = useState<Category | null>(null);
  const [isFormOpen, setFormOpen] = useState(false);
  const [isRemoveOpen, setRemoveOpen] = useState(false);

  const remove = useMutation({
    mutationFn: ({ id }: Category) => deleteCategory(id),
    onSuccess: () => applyChange(t('categories.removal.success')),
    onError: (error) =>
      toast.error(apiErrorMessage(error, t('errors.unexpected', { ns: 'common' }))),
    onSettled: () => setRemoveOpen(false),
  });

  return {
    category,
    isFormOpen,
    isRemoveOpen,
    isRemoving: remove.isPending,
    setFormOpen,
    setRemoveOpen,
    openForm: (target: Category | null) => {
      setCategory(target);
      setFormOpen(true);
    },
    requestRemove: (target: Category) => {
      setCategory(target);
      setRemoveOpen(true);
    },
    confirmRemove: () => {
      if (category !== null) {
        remove.mutate(category);
      }
    },
  };
}
