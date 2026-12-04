import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Dialog } from './Dialog.js';
import { DialogActions } from './DialogActions.js';
import { DialogClose } from './DialogClose.js';

describe('Dialog', () => {
  it('names the dialog by its title and closes from the close button', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <Dialog description="Pick one role." onOpenChange={onOpenChange} open title="Change role">
        <DialogActions>
          <DialogClose>Cancel</DialogClose>
        </DialogActions>
      </Dialog>,
    );

    expect(screen.getByRole('dialog', { name: 'Change role' })).toHaveAccessibleDescription(
      'Pick one role.',
    );

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
