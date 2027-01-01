import { useTranslation } from 'react-i18next';

import { Callout, Card, Text } from '@project-manager/ui';

import { ProjectListPagination } from '$/features/projects/components/ProjectListPagination';
import { ProjectRow } from '$/features/projects/components/ProjectRow';
import { useProjects } from '$/features/projects/hooks/useProjects';
import { LoadingCard } from '$/shared/components/LoadingCard';

type Props = {
  page: number;
  onPageChange: (page: number) => void;
};

export function ProjectList({ page, onPageChange }: Props) {
  const { t } = useTranslation('projects');
  const { projects, isPending } = useProjects(page);

  if (isPending) {
    return <LoadingCard />;
  }

  if (projects === undefined) {
    return <Callout variant="danger">{t('loadError')}</Callout>;
  }

  return (
    <Card padding="none">
      {projects.total === 0 ? (
        <Text className="p-6" tone="muted">
          {t('empty')}
        </Text>
      ) : (
        <ul className="divide-y divide-line">
          {projects.items.map((project) => (
            <ProjectRow key={project.id} project={project} />
          ))}
        </ul>
      )}
      <ProjectListPagination onPageChange={onPageChange} projects={projects} />
    </Card>
  );
}
