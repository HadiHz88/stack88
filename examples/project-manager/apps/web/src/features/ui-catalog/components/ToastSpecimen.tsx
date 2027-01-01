import { Button, toast } from '@project-manager/ui';

import { TOAST_LOADING_MS } from '$/features/ui-catalog/model/ui-catalog.constants';

const TOASTS = {
  Success: () => toast.success('Profile saved'),
  Error: () => toast.error('Could not reach the server'),
  Info: () => toast.info('A confirmation link is on its way'),
  'With an action': () =>
    toast.success('Project archived', {
      description: 'Its members keep read access until you delete it.',
      action: { label: 'Undo', onClick: () => toast.info('Project restored') },
    }),
  Loading: () =>
    toast.promise(new Promise((resolve) => setTimeout(resolve, TOAST_LOADING_MS)), {
      loading: 'Exporting members…',
      success: 'Members exported',
    }),
  'Long text': () =>
    toast.warning(
      'Three members could not be invited because their addresses already belong to another workspace.',
    ),
} as const;

export function ToastSpecimen() {
  return (
    <>
      {Object.entries(TOASTS).map(([name, show]) => (
        <Button key={name} onClick={() => show()} size="sm" variant="outline">
          {name}
        </Button>
      ))}
    </>
  );
}
