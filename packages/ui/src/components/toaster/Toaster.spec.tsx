import { act, render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Toaster } from './Toaster.js';

beforeEach(() => {
  render(<Toaster closeLabel="Fermer" label="Avis" theme="light" />);
});

describe('Toaster', () => {
  it('names its landmark and closes a toast from a labelled button', async () => {
    const user = userEvent.setup();
    act(() => void toast.success('Saved'));

    expect(await screen.findByText('Saved')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /^Avis/u })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Fermer' }));
    await waitFor(() => expect(screen.queryByText('Saved')).not.toBeInTheDocument());
  });

  it('runs the action of a toast', async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn<() => void>();
    act(() => void toast('Archived', { action: { label: 'Undo', onClick: onUndo } }));

    await user.click(await screen.findByRole('button', { name: 'Undo' }));

    expect(onUndo).toHaveBeenCalledOnce();
  });
});
