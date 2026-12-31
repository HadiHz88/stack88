import { Badge, Button, Card, LabelledSeparator, Separator, Text } from '@project-manager/ui';

export function SurfaceSpecimen() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card title="Your profile">
        <div className="flex items-center gap-2">
          <Text render={<p />} variant="heading">
            Ada Lovelace
          </Text>
          <Badge variant="accent">admin</Badge>
        </div>
        <Text tone="muted">ada@example.com</Text>
        <LabelledSeparator>or</LabelledSeparator>
        <Separator />
        <div className="flex items-center justify-between gap-3">
          <Text tone="muted" variant="caption">
            Member since 10 December 2025
          </Text>
          <Button size="sm" variant="ghost">
            Edit
          </Button>
        </div>
      </Card>
      <Card padding="sm">
        <div className="flex h-full items-center gap-3">
          <Text variant="label">Light</Text>
          <Separator orientation="vertical" />
          <Text variant="label">Dark</Text>
          <Separator orientation="vertical" />
          <Text tone="muted" variant="caption">
            padding=&quot;sm&quot; with vertical separators
          </Text>
        </div>
      </Card>
    </div>
  );
}
