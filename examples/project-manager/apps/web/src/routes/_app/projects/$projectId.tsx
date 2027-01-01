import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { BreadcrumbItem, breadcrumbLinkVariants } from '@project-manager/ui';

import { DeleteProjectButton } from '$/features/projects/components/DeleteProjectButton';
import { projectQueryOptions } from '$/features/projects/queries/projects.queries';
import { CreateTaskForm } from '$/features/tasks/components/CreateTaskForm';
import { TaskList } from '$/features/tasks/components/TaskList';
import { tasksQueryOptions } from '$/features/tasks/queries/tasks.queries';
import { prefetchQueryQuietly } from '$/lib/query-client.utils';
import { pageTitle } from '$/lib/router.utils';
import { PageBreadcrumbs } from '$/shared/components/layout/PageBreadcrumbs';
import { PageHeader } from '$/shared/components/layout/PageHeader';
import { useLocale } from '$/shared/hooks/useLocale';
import { formatLongDate } from '$/shared/utils/date.utils';
import { isMissingError } from '$/shared/utils/error.utils';

export const Route = createFileRoute('/_app/projects/$projectId')({
  loader: async ({ context, params }) => {
    void prefetchQueryQuietly(context.queryClient, tasksQueryOptions(params.projectId));

    try {
      return await context.queryClient.query(projectQueryOptions(params.projectId));
    } catch (error) {
      if (isMissingError(error)) {
        // TanStack Router shows its not-found page by throwing a NotFoundError object.
        // oxlint-disable-next-line @typescript-eslint/only-throw-error
        throw notFound();
      }
      throw error;
    }
  },
  head: ({ loaderData }) => pageTitle(loaderData?.name),
  component: ProjectPage,
});

function ProjectPage() {
  const { t } = useTranslation('projects');
  const locale = useLocale();
  const { projectId } = Route.useParams();
  const { data: project } = useSuspenseQuery(projectQueryOptions(projectId));

  return (
    <div className="max-w-3xl space-y-8">
      <PageHeader
        actions={<DeleteProjectButton project={project} />}
        breadcrumbs={
          <PageBreadcrumbs current={project.name}>
            <BreadcrumbItem>
              <Link className={breadcrumbLinkVariants()} to="/projects">
                {t('title')}
              </Link>
            </BreadcrumbItem>
          </PageBreadcrumbs>
        }
        description={t('createdOn', { date: formatLongDate(project.createdAt, locale) })}
        title={project.name}
      />
      <CreateTaskForm projectId={project.id} />
      <TaskList projectId={project.id} />
    </div>
  );
}
