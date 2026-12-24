import { SwitchField } from '@stack88/ui';

export function SwitchExample() {
  return (
    <div className="max-w-sm">
      <SwitchField
        defaultChecked
        description="A summary of the week, every Monday."
        label="Weekly digest"
      />
    </div>
  );
}
