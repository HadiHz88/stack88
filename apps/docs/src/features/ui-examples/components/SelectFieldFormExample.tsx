import { useState } from 'react';

import { Button, SelectField } from '@stack88/ui';

const COUNTRIES = [
  { value: 'fr', label: 'France' },
  { value: 'lb', label: 'Lebanon' },
  { value: 'jp', label: 'Japan' },
];

export function SelectFieldFormExample() {
  const [country, setCountry] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState<string>();

  return (
    <form
      className="flex max-w-xs flex-col gap-4"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setError(country === null ? 'Choose a country.' : undefined);
        setSent(country ?? undefined);
      }}
    >
      <SelectField
        error={error}
        label="Country"
        name="country"
        onValueChange={(next) => {
          setCountry(next);
          setError(undefined);
        }}
        options={COUNTRIES}
        placeholder="Choose a country"
        value={country}
      />
      <Button className="self-start" type="submit">
        Save
      </Button>
      <p aria-live="polite" className="text-sm text-muted">
        {sent !== undefined && `Submitted: ${sent}`}
      </p>
    </form>
  );
}
