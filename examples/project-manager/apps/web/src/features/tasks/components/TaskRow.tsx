import { useTranslation } from 'react-i18next';

import { TASK_STATUSES, type Task } from '@project-manager/schemas';
import { Button, SegmentedControl, SegmentedControlItem, Text } from '@project-manager/ui';
import { TrashIcon } from '@project-manager/ui/icons';

import { useTask } from '$/features/tasks/hooks/useTask';

type Props = {
  task: Task;
};

export function TaskRow({ task }: Props) {
  const { t } = useTranslation('tasks');
  const { status, setStatus, deleteTask, isDeleting } = useTask(task);

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 px-6 py-4">
      <Text className="min-w-48 flex-1 break-words" variant="label">
        {task.title}
      </Text>
      <SegmentedControl
        aria-label={t('statusOf', { title: task.title })}
        onValueChange={setStatus}
        value={status}
      >
        {TASK_STATUSES.map((option) => (
          <SegmentedControlItem key={option} value={option}>
            {t(`status.${option}`)}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <Button
        aria-label={t('delete', { title: task.title })}
        loading={isDeleting}
        onClick={deleteTask}
        size="sm"
        variant="ghost"
      >
        <TrashIcon aria-hidden="true" />
      </Button>
    </li>
  );
}
