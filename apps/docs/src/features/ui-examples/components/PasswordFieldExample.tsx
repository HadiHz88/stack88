import { PasswordField } from '@stack88/ui';

export function PasswordFieldExample() {
  return (
    <div className="max-w-xs">
      <PasswordField
        autoComplete="off"
        defaultValue="correct horse battery"
        label="Password"
        revealLabel="Show password"
      />
    </div>
  );
}
