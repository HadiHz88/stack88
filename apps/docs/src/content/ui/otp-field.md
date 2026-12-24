---
title: 'OTP field'
description: 'One box per digit for a code from an email or an app, which can be pasted whole.'
section: 'Forms'
order: 6
component:
  folder: otp-field
  baseUi: otp-field
  types: [OtpFieldProps, OtpFieldCharacters, FieldTextProps]
---

## Usage

```tsx
import { OtpField } from '@stack88/ui';

<OtpField
  label="Code"
  length={6}
  onValueChange={setCode}
  slotLabel={(position, length) => t('digit', { position, length })}
  value={code}
/>;
```

`value` is the whole code as text, because `012345` would lose its zero as a number. `slotLabel`
names each box after the first for screen readers, and the first takes the field's own label.

Phones offer the code from a message. Digits typed in Arabic arrive as `0` to `9`, and the boxes
run left to right in every language.

## When to use it

Use it for a short code people copy from somewhere else. With `autoSubmit`, clear the code when it is
wrong, or keep it and let them correct a digit, as here.

For codes with letters, set `characters="alphanumeric"`. For a long key, use a
[form field](/ui/form-field/): boxes only help when people can count them.
