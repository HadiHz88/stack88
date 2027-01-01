import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { SwitchFieldProps } from './switch.types.js';
import { SwitchField } from './SwitchField.js';

const onSubmit = vi.fn<(value: FormDataEntryValue | null) => void>();

function Example(props: Partial<SwitchFieldProps>) {
  const [checked, setChecked] = useState(false);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(new FormData(event.currentTarget).get('alerts'));
      }}
    >
      <SwitchField
        checked={checked}
        label="Alerts"
        name="alerts"
        onCheckedChange={setChecked}
        {...props}
      />
      <button type="submit">Save</button>
    </form>
  );
}

function control() {
  return screen.getByRole('switch', { name: 'Alerts' });
}

describe('SwitchField', () => {
  beforeEach(() => {
    onSubmit.mockClear();
  });

  it('toggles from its label and with Space, and submits only when on', async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.click(screen.getByText('Alerts'));
    expect(control()).toBeChecked();

    control().focus();
    await user.keyboard(' ');
    expect(control()).not.toBeChecked();

    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSubmit).toHaveBeenLastCalledWith(null);

    await user.click(control());
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSubmit).toHaveBeenLastCalledWith('on');
  });

  it.each([{ disabled: true }, { readOnly: true }])('stays as it is with %o', async (props) => {
    const user = userEvent.setup();
    render(<Example {...props} />);

    await user.click(control());

    expect(control()).not.toBeChecked();
  });

  it('describes itself with the description and the error', () => {
    render(<Example description="By email" error="Confirm your address first" />);

    expect(control()).toHaveAccessibleDescription('By email Confirm your address first');
  });
});
