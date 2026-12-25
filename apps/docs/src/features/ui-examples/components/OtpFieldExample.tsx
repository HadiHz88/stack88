import { useState } from 'react';

import { OtpField } from '@stack88/ui';

import { CODE_LENGTH } from '~/features/ui-examples/ui-examples.constants';

export function OtpFieldExample() {
  const [code, setCode] = useState('');

  return (
    <OtpField
      description="Paste the whole code into any box."
      label="Code from your email"
      length={CODE_LENGTH}
      onValueChange={setCode}
      slotLabel={(position, length) => `Digit ${position} of ${length}`}
      value={code}
    />
  );
}
