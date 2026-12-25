import { useState } from 'react';

import { Button, CheckboxField } from '@stack88/ui';

export function CheckboxFormExample() {
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState<string>();

  return (
    <form
      className="flex flex-col items-start gap-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setError(accepted ? undefined : 'Accept the terms to continue.');
      }}
    >
      <CheckboxField
        checked={accepted}
        error={error}
        label="I accept the terms"
        name="terms"
        onCheckedChange={(next) => {
          setAccepted(next);
          setError(undefined);
        }}
      />
      <Button type="submit">Create account</Button>
    </form>
  );
}
