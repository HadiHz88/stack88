import { Button, toast, Toaster } from '@stack88/ui';

const EXPORT_TIME_MS = 1800;

function archive() {
  toast.success('Project archived', {
    description: 'Its members can still read it.',
    action: { label: 'Undo', onClick: () => toast.info('Project restored') },
  });
}

function exportMembers() {
  const file = new Promise((resolve) => {
    window.setTimeout(resolve, EXPORT_TIME_MS);
  });

  toast.promise(file, {
    loading: 'Preparing the export…',
    success: 'Export ready',
    error: 'The export failed. Try again.',
  });
}

export function ToasterExample() {
  return (
    <div className="flex flex-wrap gap-3">
      <Button onClick={archive} variant="outline">
        Archive project
      </Button>
      <Button onClick={exportMembers} variant="outline">
        Export members
      </Button>
      <Button
        onClick={() => toast.error('The invitation was not sent. Try again.')}
        variant="outline"
      >
        Send an invitation
      </Button>
      <Toaster closeLabel="Close" label="Notifications" />
    </div>
  );
}
