import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { RadioCard } from './RadioCard.js';
import { RadioGroup } from './RadioGroup.js';

describe('RadioGroup', () => {
  it('names each card by its label, describes it, and reports the chosen value', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: string) => void>();
    render(
      <RadioGroup aria-label="Role" onValueChange={onValueChange} value="user">
        <RadioCard description="Manages every account." label="Admin" value="admin" />
        <RadioCard label="User" value="user" />
      </RadioGroup>,
    );

    const admin = screen.getByRole('radio', { name: 'Admin' });

    expect(admin).toHaveAccessibleDescription('Manages every account.');
    expect(screen.getByRole('radio', { name: 'User' })).toBeChecked();

    await user.click(screen.getByText('Manages every account.'));

    expect(onValueChange).toHaveBeenCalledWith('admin');
  });
});
