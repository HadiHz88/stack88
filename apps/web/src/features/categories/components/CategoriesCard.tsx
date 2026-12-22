import { useTranslation } from 'react-i18next';

import { DataTable, type TableSearch } from '@stack88/table';
import { Button, Callout, Card, ConfirmDialog, Dialog } from '@stack88/ui';
import { PlusIcon } from '@stack88/ui/icons';

import { CategoryForm } from '$/features/categories/components/CategoryForm';
import { useCategories } from '$/features/categories/hooks/useCategories';
import { LoadingCard } from '$/shared/components/LoadingCard';

type Props = {
  search: TableSearch;
  onSearchChange: (patch: TableSearch) => void;
};

export function CategoriesCard({ search, onSearchChange }: Props) {
  const { t } = useTranslation('posts');
  const { t: tCommon } = useTranslation();
  const vm = useCategories(search, onSearchChange);
  const name = vm.category?.name ?? '';

  if (vm.isPending) {
    return <LoadingCard />;
  }

  if (vm.isError) {
    return (
      <Card>
        <Callout variant="danger">{t('categories.loadError')}</Callout>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden" padding="none">
      <DataTable
        empty={t('categories.empty')}
        filters={
          <Button onClick={() => vm.openForm(null)} size="sm">
            <PlusIcon aria-hidden="true" className="size-4" />
            {t('categories.new')}
          </Button>
        }
        isFetching={vm.isShowingPreviousPage}
        searchLabel={t('categories.searchPlaceholder')}
        table={vm.table}
      />
      <Dialog
        onOpenChange={vm.setFormOpen}
        open={vm.isFormOpen}
        title={
          vm.category === null
            ? t('categories.form.newTitle')
            : t('categories.form.renameTitle', { name })
        }
      >
        <CategoryForm category={vm.category} onSaved={() => vm.setFormOpen(false)} />
      </Dialog>
      <ConfirmDialog
        cancelLabel={tCommon('cancel')}
        confirmLabel={t('categories.removal.confirm')}
        description={t('categories.removal.body')}
        loading={vm.isRemoving}
        onConfirm={vm.confirmRemove}
        onOpenChange={vm.setRemoveOpen}
        open={vm.isRemoveOpen}
        title={t('categories.removal.title', { name })}
        tone="danger"
      />
    </Card>
  );
}
