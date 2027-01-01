import { Button, Card, FormField, Input, PasswordField, TextareaField } from '@project-manager/ui';

import { ComboboxSpecimen } from '$/features/ui-catalog/components/ComboboxSpecimen';
import { EntryFieldSpecimen } from '$/features/ui-catalog/components/EntryFieldSpecimen';
import { SpecimenRow } from '$/features/ui-catalog/components/SpecimenRow';

export function FormSpecimen() {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card render={<form onSubmit={(event) => event.preventDefault()} />}>
        <div className="flex flex-col gap-4">
          <FormField label="Full name" placeholder="Ada Lovelace" />
          <FormField
            description="We send sign-in links and receipts here."
            label="Email"
            placeholder="ada@example.com"
            type="email"
          />
          <PasswordField
            defaultValue="hunter2"
            error="Use at least 8 characters."
            label="New password"
            revealLabel="Show password"
          />
          <TextareaField label="Bio" placeholder="A line or two about you" rows={3} />
          <ComboboxSpecimen />
          <Button type="submit">Save changes</Button>
        </div>
      </Card>
      <EntryFieldSpecimen />
      <Card className="self-start lg:col-span-full">
        <SpecimenRow label="bare input">
          <Input aria-label="Search members" placeholder="Search members" type="search" />
        </SpecimenRow>
        <SpecimenRow label="disabled">
          <Input aria-label="Workspace name" defaultValue="Read-only workspace" disabled />
        </SpecimenRow>
      </Card>
    </div>
  );
}
