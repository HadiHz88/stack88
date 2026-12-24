import { TextareaField } from '@stack88/ui';

export function TextareaFieldExample() {
  return (
    <div className="max-w-sm">
      <TextareaField
        description="Shown on your public profile."
        label="Bio"
        placeholder="A line or two about you"
      />
    </div>
  );
}
