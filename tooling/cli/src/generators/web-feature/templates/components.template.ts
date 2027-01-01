import type { DomainNames } from '../../../naming/naming.types.js';

export function listCardTemplate({ scope, domain, entity }: DomainNames): string {
  return `import { useTranslation } from 'react-i18next';

import { DataTable, type TableSearch } from '${scope}/table';
import { Callout, Card } from '${scope}/ui';

import { use${entity.pascal}List } from '$/features/${domain.kebab}/hooks/use${entity.pascal}List';
import { LoadingCard } from '$/shared/components/LoadingCard';

type Props = {
  search: TableSearch;
  onSearchChange: (patch: TableSearch) => void;
};

export function ${domain.pascal}Card({ search, onSearchChange }: Props) {
  const { t } = useTranslation('${domain.kebab}');
  const { table, isPending, isError, isShowingPreviousPage } = use${entity.pascal}List(search, onSearchChange);

  if (isPending) {
    return <LoadingCard />;
  }

  if (isError) {
    return (
      <Card>
        <Callout variant="danger">{t('loadError')}</Callout>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden" padding="none">
      <DataTable
        empty={t(search.q === undefined ? 'none' : 'empty')}
        isFetching={isShowingPreviousPage}
        searchLabel={t('searchPlaceholder')}
        table={table}
      />
    </Card>
  );
}
`;
}

export function entityFormTemplate({ scope, domain, entity }: DomainNames): string {
  return `import { useTranslation } from 'react-i18next';

import { ${entity.constant}_NAME_MAX_LENGTH, type ${entity.pascal} } from '${scope}/schemas';
import { Button, Callout, Card, FormField } from '${scope}/ui';

import { use${entity.pascal}Form } from '$/features/${domain.kebab}/hooks/use${entity.pascal}Form';

type Props = {
  ${entity.camel}: ${entity.pascal} | null;
};

export function ${entity.pascal}Form({ ${entity.camel} }: Props) {
  const { t } = useTranslation('${domain.kebab}');
  const { register, onSubmit, fieldErrors, isPending, errorMessage } = use${entity.pascal}Form(${entity.camel});

  return (
    <Card padding="none" render={<form noValidate onSubmit={(event) => void onSubmit(event)} />}>
      <div className="flex flex-col gap-5 p-6">
        <FormField
          {...register('name')}
          autoComplete="off"
          error={fieldErrors.name}
          label={t('form.name')}
          maxLength={${entity.constant}_NAME_MAX_LENGTH}
        />
        {errorMessage === null ? null : <Callout variant="danger">{errorMessage}</Callout>}
      </div>
      <div className="flex justify-end border-t border-line px-6 py-3">
        <Button loading={isPending} type="submit">
          {isPending ? t('form.submitting') : t('form.submit')}
        </Button>
      </div>
    </Card>
  );
}
`;
}

export function deleteButtonTemplate({ scope, domain, entity }: DomainNames): string {
  return `import { useTranslation } from 'react-i18next';

import type { ${entity.pascal} } from '${scope}/schemas';
import { Button, ConfirmDialog } from '${scope}/ui';
import { TrashIcon } from '${scope}/ui/icons';

import { useDelete${entity.pascal} } from '$/features/${domain.kebab}/hooks/useDelete${entity.pascal}';

type Props = {
  ${entity.camel}: ${entity.pascal};
};

export function Delete${entity.pascal}Button({ ${entity.camel} }: Props) {
  const { t } = useTranslation('${domain.kebab}');
  const { t: tCommon } = useTranslation();
  const { isConfirmOpen, setConfirmOpen, isDeleting, confirmDelete } = useDelete${entity.pascal}(${entity.camel}.id);

  return (
    <>
      <Button onClick={() => setConfirmOpen(true)} variant="outline">
        <TrashIcon aria-hidden="true" className="size-4 text-danger" />
        {t('remove.label')}
      </Button>
      <ConfirmDialog
        cancelLabel={tCommon('cancel')}
        confirmLabel={t('remove.confirm')}
        description={t('remove.body')}
        loading={isDeleting}
        onConfirm={confirmDelete}
        onOpenChange={setConfirmOpen}
        open={isConfirmOpen}
        title={t('remove.title', { name: ${entity.camel}.name })}
        tone="danger"
      />
    </>
  );
}
`;
}

export function breadcrumbsTemplate({ scope, domain }: DomainNames): string {
  return `import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { BreadcrumbItem, breadcrumbLinkVariants } from '${scope}/ui';

import { PageBreadcrumbs } from '$/shared/components/layout/PageBreadcrumbs';

type Props = {
  current: string;
};

export function ${domain.pascal}Breadcrumbs({ current }: Props) {
  const { t } = useTranslation('${domain.kebab}');

  return (
    <PageBreadcrumbs current={current}>
      <BreadcrumbItem>
        <Link className={breadcrumbLinkVariants()} to="/${domain.kebab}">
          {t('title')}
        </Link>
      </BreadcrumbItem>
    </PageBreadcrumbs>
  );
}
`;
}
