import { useState } from 'react';

import { Button, ConfirmDialog, Dialog, DialogActions, DialogClose, FormField } from '@stack88/ui';

export function DialogExample() {
  const [open, setOpen] = useState<'rename' | 'delete' | null>(null);
  const close = () => setOpen(null);

  return (
    <div className="flex flex-wrap gap-3">
      <Button onClick={() => setOpen('rename')} variant="outline">
        Rename project
      </Button>
      <Button onClick={() => setOpen('delete')} variant="danger">
        Delete project
      </Button>
      <Dialog
        description="Everyone on the project sees the new name."
        onOpenChange={close}
        open={open === 'rename'}
        title="Rename “Atlas”"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            close();
          }}
        >
          <FormField defaultValue="Atlas" label="Name" />
          <DialogActions>
            <DialogClose>Cancel</DialogClose>
            <Button type="submit">Save name</Button>
          </DialogActions>
        </form>
      </Dialog>
      <ConfirmDialog
        cancelLabel="Cancel"
        confirmLabel="Delete project"
        description="The project and its 12 files are removed for everyone. This cannot be undone."
        onConfirm={close}
        onOpenChange={close}
        open={open === 'delete'}
        title="Delete “Atlas”?"
        tone="danger"
      />
    </div>
  );
}
