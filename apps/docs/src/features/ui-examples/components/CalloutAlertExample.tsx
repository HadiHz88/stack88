import { useState } from 'react';

import { Button, Callout } from '@stack88/ui';

export function CalloutAlertExample() {
  const [hasFailed, setFailed] = useState(false);

  return (
    <div className="flex flex-col items-start gap-4">
      {hasFailed && (
        <Callout className="w-full" variant="danger">
          The members did not load. Check your connection and try again.
        </Callout>
      )}
      <Button onClick={() => setFailed((current) => !current)} variant="outline">
        {hasFailed ? 'Clear the error' : 'Load the members'}
      </Button>
    </div>
  );
}
