import { useState } from 'react';

import { Button, PasswordField } from '@stack88/ui';

import { PASSWORD_MIN_LENGTH } from '~/features/ui-examples/ui-examples.constants';

export function PasswordFieldFormExample() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();

  return (
    <form
      className="flex max-w-xs flex-col gap-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const isShort = password.length < PASSWORD_MIN_LENGTH;
        setError(isShort ? `Use at least ${PASSWORD_MIN_LENGTH} characters.` : undefined);
      }}
    >
      <PasswordField
        autoComplete="new-password"
        description={`At least ${PASSWORD_MIN_LENGTH} characters.`}
        error={error}
        label="New password"
        onChange={(event) => setPassword(event.target.value)}
        revealLabel="Show password"
        value={password}
      />
      <Button className="self-start" type="submit">
        Change password
      </Button>
    </form>
  );
}
