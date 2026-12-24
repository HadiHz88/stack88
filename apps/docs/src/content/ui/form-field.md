---
title: 'Form field'
description: 'A text input with its label, description and error, wired together for screen readers.'
section: 'Forms'
order: 1
component:
  folder: form-field
  baseUi: field
  types: [FormFieldProps, FieldTextProps, InputProps]
---

## Usage

```tsx
import { FormField } from '@stack88/ui';

<FormField label="Email" type="email" autoComplete="email" />;
```

It takes every attribute of an `<input>`, so a form library can spread its own. This is how the sign-in
form uses it, with React Hook Form:

```tsx
<FormField {...register('email')} error={fieldErrors.email} label={t('fields.email')} />
```

The field shows an error when `error` is a string, and none when it is `undefined`. An empty string
still counts as an error.

## When to use it

Use it for one line of text: a name, an email, an address.

- For several lines, use a [textarea field](/ui/textarea-field/).
- For a password, use a [password field](/ui/password-field/).
- For an amount, use a [number field](/ui/number-field/). `type="number"` follows the browser's language, not the one your app shows.

A placeholder is an example, never the label: it disappears when people start typing. `Input` is
the same box without a label, for the rare place where something else names it.
