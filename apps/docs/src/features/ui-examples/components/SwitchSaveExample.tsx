import { useState } from 'react';

import { SwitchField } from '@stack88/ui';

const SAVE_TIME_MS = 900;

export function SwitchSaveExample() {
  const [isPublic, setPublic] = useState(false);
  const [error, setError] = useState<string>();

  // Stands in for a request that fails, to show the way back.
  function save(next: boolean) {
    setPublic(next);
    setError(undefined);
    window.setTimeout(() => {
      setPublic(!next);
      setError('Your change was not saved. Try again.');
    }, SAVE_TIME_MS);
  }

  return (
    <div className="flex max-w-sm flex-col gap-5">
      <SwitchField checked={isPublic} error={error} label="Public profile" onCheckedChange={save} />
      <SwitchField disabled label="Two-step verification" description="Set a password first." />
    </div>
  );
}
