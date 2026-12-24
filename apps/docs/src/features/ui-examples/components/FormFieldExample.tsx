import { FormField } from '@stack88/ui';

export function FormFieldExample() {
  return (
    <div className="max-w-xs">
      <FormField
        autoComplete="off"
        description="We send receipts here."
        label="Email"
        placeholder="ada@example.com"
        type="email"
      />
    </div>
  );
}
