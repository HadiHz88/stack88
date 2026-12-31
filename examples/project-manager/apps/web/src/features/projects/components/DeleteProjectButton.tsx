import { useTranslation } from 'react-i18next';

import type { Project } from '@project-manager/schemas';
import { Button, ConfirmDialog } from '@project-manager/ui';

import { useDeleteProject } from '$/features/projects/hooks/useDeleteProject';

type Props = {
  project: Project;
};

export function DeleteProjectButton({ project }: Props) {
  const { t } = useTranslation('projects');
  const { t: tCommon } = useTranslation();
  const { deleteProject, isPending, isConfirming, setIsConfirming } = useDeleteProject(project.id);

  return (
    <>
      <Button onClick={() => setIsConfirming(true)} variant="outline">
        {t('delete')}
      </Button>
      <ConfirmDialog
        cancelLabel={tCommon('cancel')}
        confirmLabel={t('delete')}
        description={t('deleteBody')}
        loading={isPending}
        onConfirm={deleteProject}
        onOpenChange={setIsConfirming}
        open={isConfirming}
        title={t('deleteTitle', { name: project.name })}
        tone="danger"
      />
    </>
  );
}
