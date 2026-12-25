---
title: 'Password field'
description: 'A form field that hides what is typed, with a button to show it.'
section: 'Forms'
order: 2
component:
  folder: password-field
  baseUi: field
  types: [PasswordFieldProps, FormFieldProps, FieldTextProps]
---

## Usage

```tsx
import { PasswordField } from '@stack88/ui';

<PasswordField autoComplete="current-password" label="Password" revealLabel="Show password" />;
```

It is a [form field](/ui/form-field/) with one more prop. `revealLabel` names the eye button and stays
the same when the password is visible, because the button also says that it is pressed.

## Help password managers

Set `autoComplete`, so they know what to do:

- `current-password` to sign in: they fill it.
- `new-password` to sign up or change one: they offer to create it.

Let people paste, and do not ask them to type a new password twice. The eye does that job.
