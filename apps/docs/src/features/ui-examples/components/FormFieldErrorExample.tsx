import { useState } from 'react';

import { Button, FormField } from '@stack88/ui';

export function FormFieldErrorExample() {
  const [name, setName] = useState('');
  const [error, setError] = useState<string>();

  return (
    <form
      className="flex max-w-xs flex-col gap-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setError(name.trim() === '' ? 'Enter a project name.' : undefined);
      }}
    >
      <FormField
        error={error}
        label="Project name"
        onChange={(event) => {
          setName(event.target.value);
          setError(undefined);
        }}
        value={name}
      />
      <Button className="self-start" type="submit">
        Create project
      </Button>
    </form>
  );
}
