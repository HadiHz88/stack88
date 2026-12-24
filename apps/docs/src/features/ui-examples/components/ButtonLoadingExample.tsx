import { useState } from 'react';

import { Button } from '@stack88/ui';

const SAVE_TIME_MS = 1500;

export function ButtonLoadingExample() {
  const [isSaving, setSaving] = useState(false);

  function save() {
    setSaving(true);
    window.setTimeout(() => setSaving(false), SAVE_TIME_MS);
  }

  return (
    <Button loading={isSaving} onClick={save}>
      {isSaving ? 'Saving…' : 'Save changes'}
    </Button>
  );
}
