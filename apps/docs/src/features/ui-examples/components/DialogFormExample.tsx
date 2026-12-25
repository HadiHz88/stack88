import { useState } from 'react';

import { Button, Dialog, DialogActions, DialogClose, FormField, Text } from '@stack88/ui';

export function DialogFormExample() {
  const [isOpen, setOpen] = useState(false);
  const [name, setName] = useState('Atlas');

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button onClick={() => setOpen(true)} variant="outline">
        Rename project
      </Button>
      <Text tone="muted" variant="small">
        {name}
      </Text>
      <Dialog
        description="Everyone on the project sees the new name."
        onOpenChange={setOpen}
        open={isOpen}
        title={`Rename “${name}”`}
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const next = new FormData(event.currentTarget).get('name');
            setName(typeof next === 'string' && next.trim() !== '' ? next.trim() : name);
            setOpen(false);
          }}
        >
          <FormField autoComplete="off" defaultValue={name} label="Name" name="name" />
          <DialogActions>
            <DialogClose>Cancel</DialogClose>
            <Button type="submit">Save name</Button>
          </DialogActions>
        </form>
      </Dialog>
    </div>
  );
}
