---
title: 'Toaster'
description: 'Short messages in the corner that say something finished, and leave by themselves.'
section: 'Overlays and messages'
order: 3
component:
  folder: toaster
  library: { name: 'Sonner', url: 'https://sonner.emilkowal.ski/' }
  types: [ToasterProps]
---

## Usage

Render `Toaster` once, near the root of the app. The web app already does, in `AppToaster`. Then call
`toast` from anywhere, a hook included:

```tsx
import { toast } from '@stack88/ui';

toast.success('Project archived');
```

`toast.error`, `toast.info` and `toast.warning` work the same way. Each takes a `description` and an
`action`, and `toast.promise` follows a request from start to end.

`label` names the list of messages for screen readers, and `closeLabel` names each close button.

## When to use it

Use it for news about something people just did, when they do not have to act on it.

- For an error in a form, use the field's own `error`. A message in a corner is gone before people
  find the field.
- For something that stays true, such as an unpaid invoice, use a callout in the page.
- For a question, use a [confirm dialog](/ui/confirm-dialog/).

An action in a toast must also exist elsewhere, unless it is Undo.
