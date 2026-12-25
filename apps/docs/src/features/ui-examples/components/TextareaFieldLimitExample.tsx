import { useState } from 'react';

import { TextareaField } from '@stack88/ui';

const MAX_LENGTH = 80;

export function TextareaFieldLimitExample() {
  const [note, setNote] = useState('Meet at the north entrance.');
  const extra = note.length - MAX_LENGTH;

  return (
    <div className="max-w-sm">
      <TextareaField
        description={`${note.length} of ${MAX_LENGTH} characters`}
        error={extra > 0 ? `Remove ${extra} characters.` : undefined}
        label="Note for the driver"
        onChange={(event) => setNote(event.target.value)}
        rows={4}
        value={note}
      />
    </div>
  );
}
