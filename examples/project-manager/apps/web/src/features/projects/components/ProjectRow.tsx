import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import type { Project } from '@project-manager/schemas';
import { Text } from '@project-manager/ui';
import { CaretRightIcon } from '@project-manager/ui/icons';

import { useLocale } from '$/shared/hooks/useLocale';
import { formatLongDate } from '$/shared/utils/date.utils';

type Props = {
  project: Project;
};

export function ProjectRow({ project }: Props) {
  const { t } = useTranslation('projects');
  const locale = useLocale();

  return (
    <li>
      <Link
        className="flex items-center gap-4 px-6 py-4 hover:bg-surface-subtle"
        params={{ projectId: project.id }}
        to="/projects/$projectId"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <Text className="truncate" variant="label">
            {project.name}
          </Text>
          <Text variant="caption">
            {t('createdOn', { date: formatLongDate(project.createdAt, locale) })}
          </Text>
        </div>
        <CaretRightIcon aria-hidden="true" className="text-muted rtl:-scale-x-100" />
      </Link>
    </li>
  );
}
