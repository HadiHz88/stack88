import { useState } from 'react';

import { Button, FormField } from '@stack88/ui';
import { XIcon } from '@stack88/ui/icons';

export function FormFieldActionExample() {
  const [link, setLink] = useState('https://example.com/invite/atlas');

  return (
    <div className="flex max-w-xs flex-col gap-4">
      <FormField
        action={
          <Button
            aria-label="Clear the link"
            onClick={() => setLink('')}
            className="size-8 px-0"
            size="sm"
            variant="ghost"
          >
            <XIcon aria-hidden="true" className="size-4" />
          </Button>
        }
        label="Invite link"
        onChange={(event) => setLink(event.target.value)}
        value={link}
      />
      <FormField defaultValue="ada@example.com" disabled label="Disabled" />
      <FormField defaultValue="ada@example.com" label="Read-only" readOnly />
    </div>
  );
}
