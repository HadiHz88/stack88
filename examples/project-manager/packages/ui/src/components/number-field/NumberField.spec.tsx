import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { NumberFieldProps } from './number-field.types.js';
import { NumberField } from './NumberField.js';

const onSubmit = vi.fn<(value: number | null) => void>();
const onValueChange = vi.fn<(value: number | null) => void>();

function Example({
  initial = null,
  ...props
}: Partial<NumberFieldProps> & { initial?: number | null }) {
  const [value, setValue] = useState(initial);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(value);
      }}
    >
      <NumberField
        decrementLabel="Fewer seats"
        incrementLabel="More seats"
        label="Seats"
        locale="en"
        onValueChange={(next) => {
          onValueChange(next);
          setValue(next);
        }}
        value={value}
        {...props}
      />
      <button type="submit">Save</button>
    </form>
  );
}

function input() {
  return screen.getByRole('textbox', { name: 'Seats' });
}

describe('NumberField', () => {
  beforeEach(() => {
    onSubmit.mockClear();
    onValueChange.mockClear();
  });

  it('steps with its buttons and arrow keys, and stops at the bounds', async () => {
    const user = userEvent.setup();
    render(<Example initial={8} max={10} min={0} step={2} />);

    await user.click(screen.getByRole('button', { name: 'More seats' }));
    expect(input()).toHaveValue('10');
    expect(screen.getByRole('button', { name: 'More seats' })).toBeDisabled();

    await user.click(input());
    await user.keyboard('{ArrowUp}');
    expect(input()).toHaveValue('10');

    await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(input()).toHaveValue('8');

    await user.keyboard('{Home}');
    expect(input()).toHaveValue('0');
  });

  it('reports an emptied field as null, not zero', async () => {
    const user = userEvent.setup();
    render(<Example initial={5} />);

    await user.clear(input());
    await user.tab();

    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(input()).toHaveValue('');
  });

  it('brings a typed value back inside the bounds, on blur and on Enter', async () => {
    const user = userEvent.setup();
    render(<Example max={10} min={1} />);

    await user.type(input(), '99');
    await user.tab();
    expect(input()).toHaveValue('10');

    await user.clear(input());
    await user.type(input(), '99{Enter}');
    expect(onSubmit).toHaveBeenLastCalledWith(10);
  });

  it.each([
    { locale: 'en', typed: '1234.5', shown: '1,234.5' },
    { locale: 'fr', typed: '1234,5', shown: '1\u202F234,5' },
    { locale: 'ar-EG', typed: '١٢٣٤٫٥', shown: '١٬٢٣٤٫٥' },
  ])('reads and formats numbers the way $locale writes them', async ({ locale, typed, shown }) => {
    const user = userEvent.setup();
    render(<Example locale={locale} />);

    await user.type(input(), typed);
    await user.tab();

    expect(onValueChange).toHaveBeenLastCalledWith(1234.5);
    expect(input()).toHaveValue(shown);
  });

  it('ignores letters, typed or pasted', async () => {
    const user = userEvent.setup();
    render(<Example initial={5} />);

    await user.type(input(), 'abc');
    fireEvent.paste(input(), { clipboardData: { getData: () => 'many' } });
    await user.tab();

    expect(input()).toHaveValue('5');
  });

  it.each([{ disabled: true }, { readOnly: true }])('stays as it is with %o', async (props) => {
    const user = userEvent.setup();
    render(<Example initial={5} {...props} />);

    await user.click(screen.getByRole('button', { name: 'More seats' }));
    await user.type(input(), '1{ArrowUp}');

    expect(input()).toHaveValue('5');
  });

  it('carries its error, and no English role description', () => {
    render(<Example description="Up to 10" error="Pick a number" />);

    expect(input()).toHaveAttribute('aria-invalid', 'true');
    expect(input()).toHaveAccessibleDescription('Up to 10 Pick a number');
    expect(input()).not.toHaveAttribute('aria-roledescription');
  });
});
