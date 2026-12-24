import { useState } from 'react';

import { Button, ConfirmDialog } from '@stack88/ui';

const DELETE_TIME_MS = 1500;

export function ConfirmDialogExample() {
  const [isOpen, setOpen] = useState(false);
  const [isDeleting, setDeleting] = useState(false);

  // Stands in for a request. The dialog closes when it is over, not when the button is pressed.
  function deleteProject() {
    setDeleting(true);
    window.setTimeout(() => {
      setDeleting(false);
      setOpen(false);
    }, DELETE_TIME_MS);
  }

  return (
    <>
      <Button onClick={() => setOpen(true)} variant="danger">
        Delete project
      </Button>
      <ConfirmDialog
        cancelLabel="Keep it"
        confirmLabel="Delete project"
        description="The project and its 12 files are removed for everyone. This cannot be undone."
        loading={isDeleting}
        onConfirm={deleteProject}
        onOpenChange={setOpen}
        open={isOpen}
        title="Delete “Atlas”?"
        tone="danger"
      />
    </>
  );
}
