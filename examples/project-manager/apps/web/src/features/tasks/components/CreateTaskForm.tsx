import { useTranslation } from 'react-i18next';

import { TASK_TITLE_MAX_LENGTH } from '@project-manager/schemas';
import { Button, Card, FormField } from '@project-manager/ui';

import { useCreateTask } from '$/features/tasks/hooks/useCreateTask';

type Props = {
  projectId: string;
};

export function CreateTaskForm({ projectId }: Props) {
  const { t } = useTranslation('tasks');
  const { register, onSubmit, titleError, isPending } = useCreateTask(projectId);

  return (
    <Card padding="none" render={<form noValidate onSubmit={(event) => void onSubmit(event)} />}>
      <div className="p-6">
        <FormField
          {...register('title')}
          autoComplete="off"
          error={titleError}
          label={t('new')}
          maxLength={TASK_TITLE_MAX_LENGTH}
        />
      </div>
      <div className="flex justify-end border-t border-line px-6 py-3">
        <Button loading={isPending} type="submit">
          {t('create')}
        </Button>
      </div>
    </Card>
  );
}
