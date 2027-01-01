import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SegmentedControl } from './SegmentedControl.js';
import { SegmentedControlItem } from './SegmentedControlItem.js';

describe('SegmentedControl', () => {
  it('marks the active segment pressed and emits changes on click', async () => {
    const onValueChange = vi.fn<(value: 'light' | 'dark') => void>();
    const user = userEvent.setup();

    render(
      <SegmentedControl aria-label="Theme" onValueChange={onValueChange} value="light">
        <SegmentedControlItem value="light">Light</SegmentedControlItem>
        <SegmentedControlItem value="dark">Dark</SegmentedControlItem>
      </SegmentedControl>,
    );

    const light = screen.getByRole('button', { name: 'Light' });
    const dark = screen.getByRole('button', { name: 'Dark' });

    expect(light).toHaveAttribute('aria-pressed', 'true');
    expect(dark).toHaveAttribute('aria-pressed', 'false');

    await user.click(dark);
    expect(onValueChange).toHaveBeenCalledWith('dark');
  });

  it('ignores clicking the already-active segment so one option stays selected', async () => {
    const onValueChange = vi.fn<(value: 'en' | 'fr') => void>();
    const user = userEvent.setup();

    render(
      <SegmentedControl aria-label="Language" onValueChange={onValueChange} value="en">
        <SegmentedControlItem value="en">EN</SegmentedControlItem>
        <SegmentedControlItem value="fr">FR</SegmentedControlItem>
      </SegmentedControl>,
    );

    await user.click(screen.getByRole('button', { name: 'EN' }));
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
