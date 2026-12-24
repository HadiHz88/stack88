import { Text } from '@stack88/ui';

export function TextToneExample() {
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-2">
      <Text variant="label">Default</Text>
      <Text tone="muted" variant="label">
        Muted
      </Text>
      <Text tone="accent" variant="label">
        Accent
      </Text>
      <Text tone="success" variant="label">
        Success
      </Text>
      <Text tone="warning" variant="label">
        Warning
      </Text>
      <Text tone="danger" variant="label">
        Danger
      </Text>
    </div>
  );
}
