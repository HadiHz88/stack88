import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { SelectFieldProps } from './select-field.types.js';
import { SelectField } from './SelectField.js';

const OPTIONS = [
  { value: 'viewer', label: 'Viewer' },
  { value: 'editor', label: 'Editor' },
  { value: 'owner', label: 'Owner', disabled: true },
];

const onSubmit = vi.fn<(role: FormDataEntryValue | null) => void>();

function Example({
  initial = null,
  ...props
}: Partial<SelectFieldProps> & { initial?: string | null }) {
  const [value, setValue] = useState(initial);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(new FormData(event.currentTarget).get('role'));
      }}
    >
      <SelectField
        label="Role"
        name="role"
        onValueChange={setValue}
        options={OPTIONS}
        placeholder="Choose a role"
        value={value}
        {...props}
      />
      <button type="submit">Save</button>
    </form>
  );
}

function trigger() {
  return screen.getByRole('combobox', { name: 'Role' });
}

describe('SelectField', () => {
  beforeEach(() => {
    onSubmit.mockClear();
  });

  it('shows the placeholder, then the label of the choice, and submits its value', async () => {
    const user = userEvent.setup();
    render(<Example />);
    expect(trigger()).toHaveTextContent('Choose a role');

    await user.click(trigger());
    await user.click(await screen.findByRole('option', { name: 'Editor' }));

    expect(trigger()).toHaveTextContent('Editor');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSubmit).toHaveBeenLastCalledWith('editor');
  });

  it('chooses with the keyboard without submitting the form', async () => {
    const user = userEvent.setup();
    render(<Example initial="viewer" />);

    trigger().focus();
    await user.keyboard('{Enter}');
    await screen.findByRole('listbox');
    await user.keyboard('{ArrowDown}{Enter}');

    await waitFor(() => expect(trigger()).toHaveTextContent('Editor'));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('keeps the choice when Escape closes the list', async () => {
    const user = userEvent.setup();
    render(<Example initial="viewer" />);

    await user.click(trigger());
    await screen.findByRole('listbox');
    await user.keyboard('{ArrowDown}{Escape}{Escape}');

    expect(trigger()).toHaveTextContent('Viewer');
  });

  it('greys out what cannot be chosen', async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.click(trigger());

    expect(await screen.findByRole('option', { name: 'Owner' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('stays closed while disabled, and keeps its choice while read-only', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Example disabled initial="viewer" />);

    await user.click(trigger());
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    rerender(<Example initial="viewer" readOnly />);
    await user.click(trigger());
    await user.click(await screen.findByRole('option', { name: 'Editor' }));
    expect(trigger()).toHaveTextContent('Viewer');
  });

  it('marks the trigger invalid and describes it with the error', () => {
    render(<Example error="Pick a role" />);

    expect(trigger()).toHaveAttribute('aria-invalid', 'true');
    expect(trigger()).toHaveAccessibleDescription('Pick a role');
  });
});
