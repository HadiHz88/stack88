import { useState } from 'react';

import { Button, FormField, PasswordField, TextareaField } from '@stack88/ui';

import { PASSWORD_MIN_LENGTH } from '~/features/ui-examples/ui-examples.constants';

export function FieldExample() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();

  return (
    <form
      className="flex max-w-sm flex-col gap-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const isShort = password.length < PASSWORD_MIN_LENGTH;
        setError(isShort ? `Use at least ${PASSWORD_MIN_LENGTH} characters.` : undefined);
      }}
    >
      <FormField
        description="We send receipts here."
        label="Email"
        placeholder="ada@example.com"
        type="email"
      />
      <PasswordField
        autoComplete="off"
        error={error}
        label="New password"
        onChange={(event) => setPassword(event.target.value)}
        revealLabel="Show password"
        value={password}
      />
      <TextareaField label="Bio" placeholder="A line or two about you" rows={3} />
      <Button className="self-start" type="submit">
        Save changes
      </Button>
    </form>
  );
}
