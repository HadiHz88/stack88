import { useState } from 'react';

import {
  Button,
  Dialog,
  DialogActions,
  DialogClose,
  RadioCard,
  RadioGroup,
} from '@project-manager/ui';

import { SpecimenRow } from '$/features/ui-catalog/components/SpecimenRow';
import { SHARE_ACCESS_OPTIONS } from '$/features/ui-catalog/model/ui-catalog.constants';

export function FormDialogExample() {
  const [isShareOpen, setShareOpen] = useState(false);
  const [access, setAccess] = useState<string>('private');

  return (
    <>
      <SpecimenRow label="form">
        <Button onClick={() => setShareOpen(true)} variant="outline">
          Share project
        </Button>
      </SpecimenRow>
      <Dialog
        description="Choose who can open “Atlas”. You can change it at any time."
        onOpenChange={setShareOpen}
        open={isShareOpen}
        title="Share “Atlas”"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setShareOpen(false);
          }}
        >
          <RadioGroup aria-label="Access" onValueChange={setAccess} value={access}>
            {SHARE_ACCESS_OPTIONS.map((option) => (
              <RadioCard
                description={option.description}
                key={option.value}
                label={option.label}
                value={option.value}
              />
            ))}
          </RadioGroup>
          <DialogActions>
            <DialogClose>Cancel</DialogClose>
            <Button type="submit">Save access</Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
