import { Badge, Button, Callout, toast, Toaster } from '@stack88/ui';

function archive() {
  toast.success('Project archived', {
    description: 'Its members keep read access until you delete it.',
    action: { label: 'Undo', onClick: () => toast.info('Project restored') },
  });
}

export function FeedbackExample() {
  return (
    <div className="flex flex-col items-start gap-5">
      <Callout alert={false} className="w-full" variant="info">
        A confirmation link is on its way to ada@example.com.
      </Callout>
      <Callout alert={false} className="w-full" variant="warning">
        This account has no recovery email. Add one in settings.
      </Callout>
      <div className="flex flex-wrap gap-2">
        <Badge>Draft</Badge>
        <Badge variant="accent">Admin</Badge>
        <Badge variant="success">Active</Badge>
        <Badge variant="danger">Banned</Badge>
      </div>
      <Button onClick={archive} variant="outline">
        Archive project
      </Button>
      <Toaster closeLabel="Close" label="Notifications" />
    </div>
  );
}
