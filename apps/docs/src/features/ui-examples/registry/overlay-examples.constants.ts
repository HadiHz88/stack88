export const OVERLAY_EXAMPLES = {
  dialog: {
    page: 'ui/dialog',
    isLead: true,
    title: 'Dialog',
    file: 'DialogFormExample.tsx',
    description:
      'Tab stays inside it. Escape or a click outside closes it, and focus goes back to the button.',
  },
  confirmDialog: {
    page: 'ui/confirm-dialog',
    isLead: true,
    title: 'Confirm dialog',
    file: 'ConfirmDialogExample.tsx',
    description:
      'A click outside does nothing here: people have to answer. While it deletes, neither Escape nor its buttons work.',
  },
  toaster: {
    page: 'ui/toaster',
    isLead: true,
    title: 'Toaster',
    file: 'ToasterExample.tsx',
    description:
      'Send a few. They stack, wait while the pointer is on them, and each has a close button.',
  },
} as const;
