import { useTranslation } from 'react-i18next';

import { PROJECT_NAME_MAX_LENGTH } from '@project-manager/schemas';
import { Button, Card, FormField } from '@project-manager/ui';

import { useCreateProject } from '$/features/projects/hooks/useCreateProject';

export function CreateProjectForm() {
  const { t } = useTranslation('projects');
  const { register, onSubmit, nameError, isPending } = useCreateProject();

  return (
    <Card padding="none" render={<form noValidate onSubmit={(event) => void onSubmit(event)} />}>
      <div className="p-6">
        <FormField
          {...register('name')}
          autoComplete="off"
          error={nameError}
          label={t('name')}
          maxLength={PROJECT_NAME_MAX_LENGTH}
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
