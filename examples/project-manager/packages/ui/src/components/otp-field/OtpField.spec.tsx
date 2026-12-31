import { DirectionProvider } from '@base-ui/react/direction-provider';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { OtpFieldProps } from './otp-field.types.js';
import { OtpField } from './OtpField.js';

const onSubmit = vi.fn<(code: string) => void>();
const onBlur = vi.fn<() => void>();

function Example({ initial = '', ...props }: Partial<OtpFieldProps> & { initial?: string }) {
  const [value, setValue] = useState(initial);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(value);
      }}
    >
      <OtpField
        label="Code"
        length={4}
        onBlur={onBlur}
        onValueChange={setValue}
        slotLabel={(position, length) => `Digit ${position} of ${length}`}
        value={value}
        {...props}
      />
      <button type="submit">Save</button>
    </form>
  );
}

function slots() {
  return screen.getAllByRole('textbox');
}

function code() {
  return slots()
    .map((slot) => (slot instanceof HTMLInputElement ? slot.value : ''))
    .join('');
}

describe('OtpField', () => {
  beforeEach(() => {
    onSubmit.mockClear();
    onBlur.mockClear();
  });

  it('names every slot and offers the code from a message to the first', () => {
    render(<Example />);

    expect(slots()).toHaveLength(4);
    expect(screen.getByRole('textbox', { name: 'Code' })).toHaveAttribute(
      'autocomplete',
      'one-time-code',
    );
    expect(screen.getByRole('textbox', { name: 'Digit 4 of 4' })).toHaveAttribute(
      'inputmode',
      'numeric',
    );
  });

  it('moves along while typing and back while deleting', async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.click(screen.getByRole('textbox', { name: 'Code' }));
    await user.keyboard('12x3');
    expect(code()).toBe('123');
    expect(screen.getByRole('textbox', { name: 'Digit 4 of 4' })).toHaveFocus();

    await user.keyboard('{Backspace}');
    expect(code()).toBe('12');
  });

  it('corrects a wrong last digit in its own slot, and clears them all with Ctrl', async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.click(screen.getByRole('textbox', { name: 'Code' }));
    await user.keyboard('1239{Backspace}4');
    expect(code()).toBe('1234');

    await user.keyboard('{Control>}{Backspace}{/Control}');
    expect(code()).toBe('');
  });

  it.each(['1234', ' 12-34 ', '١٢٣٤'])('fills every slot from a pasted %j', (pasted) => {
    render(<Example />);

    fireEvent.paste(screen.getByRole('textbox', { name: 'Code' }), {
      clipboardData: { getData: () => pasted },
    });

    expect(code()).toBe('1234');
  });

  it('fills every slot from a code the browser writes into the first', () => {
    render(<Example />);

    fireEvent.change(screen.getByRole('textbox', { name: 'Code' }), { target: { value: '1234' } });

    expect(code()).toBe('1234');
  });

  it('submits a complete code by itself only when asked to', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Example />);

    await user.click(screen.getByRole('textbox', { name: 'Code' }));
    await user.keyboard('1234');
    expect(onSubmit).not.toHaveBeenCalled();

    await user.keyboard('{Backspace}');
    rerender(<Example autoSubmit />);
    await user.keyboard('4');
    expect(code()).toBe('1234');
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith('1234');
  });

  it('keeps left and right as they are in a right-to-left page', async () => {
    const user = userEvent.setup();
    render(
      <DirectionProvider direction="rtl">
        <Example initial="12" />
      </DirectionProvider>,
    );

    await user.click(screen.getByRole('textbox', { name: 'Code' }));
    await user.keyboard('{ArrowRight}');

    expect(screen.getByRole('textbox', { name: 'Digit 2 of 4' })).toHaveFocus();
  });

  it('reports a blur when focus leaves the code, not between slots', async () => {
    const user = userEvent.setup();
    render(<Example initial="12" />);

    await user.click(screen.getByRole('textbox', { name: 'Code' }));
    await user.keyboard('{ArrowRight}');
    expect(onBlur).not.toHaveBeenCalled();

    await user.tab();
    expect(onBlur).toHaveBeenCalledOnce();
  });

  it('takes letters when the code has them', async () => {
    const user = userEvent.setup();
    render(<Example characters="alphanumeric" />);

    await user.click(screen.getByRole('textbox', { name: 'Code' }));
    await user.keyboard('a1-B2');

    expect(code()).toBe('a1B2');
  });

  it('keeps the code while read-only and shows the error', async () => {
    const user = userEvent.setup();
    render(<Example error="Wrong code" initial="1234" readOnly />);

    await user.click(screen.getByRole('textbox', { name: 'Code' }));
    await user.keyboard('9{Backspace}');

    expect(code()).toBe('1234');
    expect(slots().every((slot) => slot.getAttribute('aria-invalid') === 'true')).toBe(true);
    expect(screen.getByRole('group', { name: 'Code' })).toHaveAccessibleDescription('Wrong code');
  });
});
