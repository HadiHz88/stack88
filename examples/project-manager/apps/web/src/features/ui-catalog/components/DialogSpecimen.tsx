import { useState } from 'react';

import { Button, Card, ConfirmDialog } from '@project-manager/ui';

import { FormDialogExample } from '$/features/ui-catalog/components/FormDialogExample';
import { SpecimenRow } from '$/features/ui-catalog/components/SpecimenRow';

export function DialogSpecimen() {
  const [openTone, setOpenTone] = useState<'default' | 'danger' | null>(null);
  const isDanger = openTone === 'danger';

  return (
    <Card>
      <SpecimenRow label="confirm">
        <Button onClick={() => setOpenTone('default')} variant="outline">
          Publish draft
        </Button>
        <Button onClick={() => setOpenTone('danger')} variant="danger">
          Delete project
        </Button>
      </SpecimenRow>
      <FormDialogExample />
      <ConfirmDialog
        cancelLabel="Cancel"
        confirmLabel={isDanger ? 'Delete project' : 'Publish'}
        description={
          isDanger
            ? 'The project and its 12 files are removed for everyone. This cannot be undone.'
            : 'Everyone with the link can read it straight away.'
        }
        onConfirm={() => setOpenTone(null)}
        onOpenChange={(open) => {
          if (!open) {
            setOpenTone(null);
          }
        }}
        open={openTone !== null}
        title={isDanger ? 'Delete “Atlas”?' : 'Publish this draft?'}
        tone={isDanger ? 'danger' : 'default'}
      />
    </Card>
  );
}
