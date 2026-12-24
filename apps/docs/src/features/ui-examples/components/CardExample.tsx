import { Button, Card, Text } from '@stack88/ui';

export function CardExample() {
  return (
    <Card className="max-w-sm" title="Team plan">
      <Text variant="caption">Ten seats, billed on the first of each month.</Text>
      <Button size="sm" variant="outline">
        Change plan
      </Button>
    </Card>
  );
}
