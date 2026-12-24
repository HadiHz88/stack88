---
title: 'Dialog'
description: 'A window over the page for a short task, such as renaming something.'
section: 'Overlays and messages'
order: 1
component:
  folder: dialog
  baseUi: dialog
  types: [DialogProps, DialogActionsProps, DialogCloseProps]
---

## Usage

```tsx
import { Button, Dialog, DialogActions, DialogClose } from '@stack88/ui';

<Dialog onOpenChange={setOpen} open={isOpen} title="Rename “Atlas”">
  <form onSubmit={save}>
    {/* fields */}
    <DialogActions>
      <DialogClose>Cancel</DialogClose>
      <Button type="submit">Save name</Button>
    </DialogActions>
  </form>
</Dialog>;
```

You hold `open`, and the dialog asks to change it through `onOpenChange`: when people press Escape,
click outside or use `DialogClose`. When saving fails, leave it open and show the error in the field.

`title` is its name for screen readers, so it is required. Put the actions inside the form, so Enter
sends it.

## When to use it

Use it for a task of one or two fields that belongs to the page behind it.

- To ask "are you sure?", use a [confirm dialog](/ui/confirm-dialog/).
- For a longer form, use a page. It has an address, and a click outside does not lose what people
  typed.
- To say that something worked, use a [toast](/ui/toaster/).
