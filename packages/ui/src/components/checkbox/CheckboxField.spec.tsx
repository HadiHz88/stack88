import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { CheckboxField } from './CheckboxField.js';

describe('CheckboxField', () => {
  it('toggles from its label and submits its value', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn<(terms: FormDataEntryValue | null) => void>();
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(new FormData(event.currentTarget).get('terms'));
        }}
      >
        <CheckboxField label="Accept the terms" name="terms" />
        <button type="submit">Save</button>
      </form>,
    );

    await user.click(screen.getByText('Accept the terms'));
    expect(screen.getByRole('checkbox', { name: 'Accept the terms' })).toBeChecked();

    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSubmit).toHaveBeenCalledWith('on');
  });

  it('describes itself with the description and the error', () => {
    render(
      <CheckboxField
        description="Version 2"
        error="Accept them to go on"
        label="Accept the terms"
      />,
    );

    const checkbox = screen.getByRole('checkbox', { name: 'Accept the terms' });

    expect(checkbox).toHaveAccessibleDescription('Version 2 Accept them to go on');
    expect(checkbox).toHaveAttribute('aria-invalid', 'true');
  });
});
