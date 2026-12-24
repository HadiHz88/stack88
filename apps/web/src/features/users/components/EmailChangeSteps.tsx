import { useState } from 'react';

import { EmailChangeConfirmForm } from '$/features/users/components/EmailChangeConfirmForm';
import { EmailChangeRequestForm } from '$/features/users/components/EmailChangeRequestForm';
import { IdentityGate } from '$/features/users/components/IdentityGate';

type Props = {
  onChanged: () => void;
};

export function EmailChangeSteps({ onChanged }: Props) {
  const [newEmail, setNewEmail] = useState<string | null>(null);

  return newEmail === null ? (
    <IdentityGate>
      {(requirement) => <EmailChangeRequestForm onSent={setNewEmail} requirement={requirement} />}
    </IdentityGate>
  ) : (
    <EmailChangeConfirmForm
      newEmail={newEmail}
      onBack={() => setNewEmail(null)}
      onChanged={onChanged}
    />
  );
}
