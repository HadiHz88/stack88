import { createFileRoute } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { CreateProjectForm } from '$/features/projects/components/CreateProjectForm';
import { ProjectList } from '$/features/projects/components/ProjectList';
import { projectsSearchSchema } from '$/features/projects/model/projects.schema';
import { projectsQueryOptions } from '$/features/projects/queries/projects.queries';
import { i18n } from '$/lib/i18n/i18n';
import { prefetchQueryQuietly } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';
import { PageBreadcrumbs } from '$/shared/components/layout/PageBreadcrumbs';
import { PageHeader } from '$/shared/components/layout/PageHeader';

export const Route = createFileRoute('/_app/projects/')({
  validateSearch: projectsSearchSchema,
  loaderDeps: ({ search: { page = 1 } }) => ({ page }),
  head: () => pageTitle(i18n.t('title', { ns: 'projects' })),
  loader: ({ context, deps }) =>
    prefetchQueryQuietly(context.queryClient, projectsQueryOptions(deps.page)),
  component: ProjectsPage,
});

function ProjectsPage() {
  const { t } = useTranslation('projects');
  const { page = 1 } = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader
        breadcrumbs={<PageBreadcrumbs current={t('title')} />}
        description={t('subtitle')}
        title={t('title')}
      />
      <CreateProjectForm />
      <ProjectList onPageChange={(next) => void navigate({ search: { page: next } })} page={page} />
    </div>
  );
}
