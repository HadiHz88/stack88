---
title: 'Textarea field'
description: 'Several lines of text, with the same label, description and error as a form field.'
section: 'Forms'
order: 3
component:
  folder: textarea-field
  baseUi: field
  types: [TextareaFieldProps, FieldTextProps]
---

## Usage

```tsx
import { TextareaField } from '@stack88/ui';

<TextareaField label="Bio" rows={4} />;
```

It takes every attribute of a `<textarea>`. `rows` sets the height it starts at, and people can drag
it taller.

## When to use it

Use it when an answer may need more than one line. The size of the box tells people how much you
expect, so give a short comment three rows rather than ten.

For a limit, prefer a count and an error to `maxLength`, which cuts pasted text without saying so.
