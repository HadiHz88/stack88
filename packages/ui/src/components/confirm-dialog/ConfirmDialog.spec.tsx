import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ConfirmDialog } from './ConfirmDialog.js';

function renderDialog(overrides: {
  onConfirm?: () => void;
  onOpenChange?: (open: boolean) => void;
  loading?: boolean;
}) {
  return render(
    <ConfirmDialog
      cancelLabel="Cancel"
      confirmLabel="Ban user"
      description="They are signed out everywhere."
      loading={overrides.loading}
      onConfirm={overrides.onConfirm ?? vi.fn<() => void>()}
      onOpenChange={overrides.onOpenChange ?? vi.fn<(open: boolean) => void>()}
      open
      title="Ban Grace?"
      tone="danger"
    />,
  );
}

describe('ConfirmDialog', () => {
  it('names the dialog by its title and describes the consequence', () => {
    renderDialog({});

    const dialog = screen.getByRole('alertdialog', { name: 'Ban Grace?' });

    expect(dialog).toHaveAccessibleDescription('They are signed out everywhere.');
  });

  it('confirms with the confirm button and closes with cancel', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn<() => void>();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    renderDialog({ onConfirm, onOpenChange });

    await user.click(screen.getByRole('button', { name: 'Ban user' }));
    expect(onConfirm).toHaveBeenCalledOnce();

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('stays open on Escape while its action is loading', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    renderDialog({ onOpenChange, loading: true });

    await user.keyboard('{Escape}');

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('closes on Escape once nothing is loading', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    renderDialog({ onOpenChange });

    await user.keyboard('{Escape}');

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
