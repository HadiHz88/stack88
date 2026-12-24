import { useState } from 'react';

import { OtpField, Text } from '@stack88/ui';

import { CODE_LENGTH } from '~/features/ui-examples/ui-examples.constants';

const RIGHT_CODE = '123456';

export function OtpFieldSubmitExample() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState<'right' | 'wrong'>();

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setResult(code === RIGHT_CODE ? 'right' : 'wrong');
      }}
    >
      <OtpField
        autoSubmit
        error={result === 'wrong' ? 'That code is not right. Check it and try again.' : undefined}
        label="Code"
        length={CODE_LENGTH}
        onValueChange={(next) => {
          setCode(next);
          setResult(undefined);
        }}
        slotLabel={(position, length) => `Digit ${position} of ${length}`}
        value={code}
      />
      <Text aria-live="polite" tone="muted" variant="small">
        {result === 'right' && 'Code accepted.'}
      </Text>
    </form>
  );
}
