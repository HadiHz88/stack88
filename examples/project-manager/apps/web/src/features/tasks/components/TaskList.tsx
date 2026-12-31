import { useTranslation } from 'react-i18next';

import { Callout, Card, Text } from '@project-manager/ui';

import { TaskRow } from '$/features/tasks/components/TaskRow';
import { useTasks } from '$/features/tasks/hooks/useTasks';
import { LoadingCard } from '$/shared/components/LoadingCard';

type Props = {
  projectId: string;
};

export function TaskList({ projectId }: Props) {
  const { t } = useTranslation('tasks');
  const { tasks, isPending, doneCount } = useTasks(projectId);

  if (isPending) {
    return <LoadingCard />;
  }

  if (tasks === undefined) {
    return <Callout variant="danger">{t('loadError')}</Callout>;
  }

  if (tasks.length === 0) {
    return (
      <Card>
        <Text tone="muted">{t('empty')}</Text>
      </Card>
    );
  }

  return (
    <Card padding="none">
      <Text className="border-b border-line px-6 py-3" variant="caption">
        {t('progress', { done: doneCount, total: tasks.length })}
      </Text>
      <ul className="divide-y divide-line">
        {tasks.map((task) => (
          <TaskRow key={task.id} task={task} />
        ))}
      </ul>
    </Card>
  );
}
