import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Checkbox } from './Checkbox.js';

describe('Checkbox', () => {
  it('reports the next checked state', async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn<(checked: boolean) => void>();
    render(<Checkbox aria-label="Select Ada" onCheckedChange={onCheckedChange} />);

    await user.click(screen.getByRole('checkbox', { name: 'Select Ada' }));

    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
  });

  it('exposes the mixed state when indeterminate', () => {
    render(<Checkbox aria-label="Select all" indeterminate />);

    expect(screen.getByRole('checkbox', { name: 'Select all' })).toHaveAttribute(
      'aria-checked',
      'mixed',
    );
  });
});
