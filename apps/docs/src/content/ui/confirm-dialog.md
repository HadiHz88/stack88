---
title: 'Confirm dialog'
description: 'Asks before an action that is hard to undo, and waits for an answer.'
section: 'Overlays and messages'
order: 2
component:
  folder: confirm-dialog
  baseUi: alert-dialog
  types: [ConfirmDialogProps, ConfirmDialogTone]
---

## Usage

```tsx
import { ConfirmDialog } from '@stack88/ui';

<ConfirmDialog
  cancelLabel="Keep it"
  confirmLabel="Delete project"
  description="Its 12 files are removed for everyone."
  loading={mutation.isPending}
  onConfirm={() => mutation.mutate(id)}
  onOpenChange={setOpen}
  open={isOpen}
  title="Delete “Atlas”?"
  tone="danger"
/>;
```

Pressing confirm does not close it. Close it yourself when the request is over, so a failure does not
look like a success.

## Write it so people can answer

- **The title is the question**, with the name of the thing: "Delete “Atlas”?"
- **The description says what is lost**, and whether it can come back.
- **The button repeats the verb.** People read buttons first, and "Yes" says nothing alone.

## When to use it

Use it for what cannot be undone. If it can, do it at once and offer Undo in a
[toast](/ui/toaster/). A question people see every day gets answered without reading.
