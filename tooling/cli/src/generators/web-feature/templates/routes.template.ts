import type { DomainNames } from '../../../naming/naming.types.js';

export function listRouteTemplate({ scope, domain, entity }: DomainNames): string {
  const feature = `$/features/${domain.kebab}`;

  return `import { createFileRoute, Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { tableSearchSchema } from '${scope}/table';
import { buttonVariants } from '${scope}/ui';
import { PlusIcon } from '${scope}/ui/icons';

import { ${domain.pascal}Card } from '${feature}/components/${domain.pascal}Card';
import { ${entity.camel}ListQueryOptions } from '${feature}/queries/${domain.kebab}.queries';
import { i18n } from '$/lib/i18n/i18n';
import { prefetchQueryQuietly } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';
import { PageBreadcrumbs } from '$/shared/components/layout/PageBreadcrumbs';
import { PageHeader } from '$/shared/components/layout/PageHeader';

export const Route = createFileRoute('/_app/${domain.kebab}/')({
  validateSearch: tableSearchSchema,
  loaderDeps: ({ search }) => search,
  head: () => pageTitle(i18n.t('title', { ns: '${domain.kebab}' })),
  loader: ({ context, deps }) =>
    prefetchQueryQuietly(context.queryClient, ${entity.camel}ListQueryOptions(deps)),
  component: ${domain.pascal}Page,
});

function ${domain.pascal}Page() {
  const { t } = useTranslation('${domain.kebab}');
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <div className="space-y-10">
      <PageHeader
        actions={
          <Link className={buttonVariants()} to="/${domain.kebab}/new">
            <PlusIcon aria-hidden="true" className="size-4" />
            {t('new')}
          </Link>
        }
        breadcrumbs={<PageBreadcrumbs current={t('title')} />}
        description={t('subtitle')}
        title={t('title')}
      />
      <${domain.pascal}Card
        onSearchChange={(patch) =>
          void navigate({ search: (previous) => ({ ...previous, ...patch }) })
        }
        search={search}
      />
    </div>
  );
}
`;
}

export function newRouteTemplate({ domain, entity }: DomainNames): string {
  const feature = `$/features/${domain.kebab}`;

  return `import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ${entity.pascal}Form } from '${feature}/components/${entity.pascal}Form';
import { ${domain.pascal}Breadcrumbs } from '${feature}/components/${domain.pascal}Breadcrumbs';
import { i18n } from '$/lib/i18n/i18n';
import { pageTitle } from '$/lib/router.utils';
import { PageHeader } from '$/shared/components/layout/PageHeader';

export const Route = createFileRoute('/_app/${domain.kebab}/new')({
  head: () => pageTitle(i18n.t('new', { ns: '${domain.kebab}' })),
  component: New${entity.pascal}Page,
});

function New${entity.pascal}Page() {
  const { t } = useTranslation('${domain.kebab}');

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader
        breadcrumbs={<${domain.pascal}Breadcrumbs current={t('new')} />}
        description={t('form.subtitle')}
        title={t('new')}
      />
      <${entity.pascal}Form ${entity.camel}={null} />
    </div>
  );
}
`;
}

export function detailRouteTemplate({ domain, entity }: DomainNames): string {
  const feature = `$/features/${domain.kebab}`;
  const param = `${entity.camel}Id`;

  return `import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { ${entity.pascal}Form } from '${feature}/components/${entity.pascal}Form';
import { ${domain.pascal}Breadcrumbs } from '${feature}/components/${domain.pascal}Breadcrumbs';
import { Delete${entity.pascal}Button } from '${feature}/components/Delete${entity.pascal}Button';
import { ${entity.camel}QueryOptions } from '${feature}/queries/${domain.kebab}.queries';
import { queryOrNotFound } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';
import { PageHeader } from '$/shared/components/layout/PageHeader';
import { useLocale } from '$/shared/hooks/useLocale';
import { formatLongDate } from '$/shared/utils/date.utils';

export const Route = createFileRoute('/_app/${domain.kebab}/$${param}')({
  loader: ({ context, params }) =>
    queryOrNotFound(context.queryClient, ${entity.camel}QueryOptions(params.${param})),
  head: ({ loaderData }) => pageTitle(loaderData?.name),
  component: ${entity.pascal}Page,
});

function ${entity.pascal}Page() {
  const { t } = useTranslation('${domain.kebab}');
  const locale = useLocale();
  const { ${param} } = Route.useParams();
  const { data: ${entity.camel} } = useSuspenseQuery(${entity.camel}QueryOptions(${param}));

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader
        actions={<Delete${entity.pascal}Button ${entity.camel}={${entity.camel}} />}
        breadcrumbs={<${domain.pascal}Breadcrumbs current={${entity.camel}.name} />}
        description={t('createdOn', { date: formatLongDate(${entity.camel}.createdAt, locale) })}
        title={${entity.camel}.name}
      />
      <${entity.pascal}Form key={${entity.camel}.id} ${entity.camel}={${entity.camel}} />
    </div>
  );
}
`;
}
