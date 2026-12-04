import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';

import { PasswordField } from './PasswordField.js';

describe('PasswordField', () => {
  it('hides the value until the reveal toggle is pressed', async () => {
    const user = userEvent.setup();
    const inputRef = createRef<HTMLInputElement>();
    render(
      <PasswordField label="Password" name="password" ref={inputRef} revealLabel="Show password" />,
    );

    const input = screen.getByLabelText('Password');
    const toggle = screen.getByRole('button', { name: 'Show password' });

    expect(input).toHaveAttribute('type', 'password');
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(inputRef.current).toBe(input);

    await user.click(toggle);

    expect(input).toHaveAttribute('type', 'text');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
  });

  it('keeps the error wiring of a form field', () => {
    render(
      <PasswordField
        error="Use at least 8 characters."
        label="Password"
        name="password"
        revealLabel="Show password"
      />,
    );

    expect(screen.getByLabelText('Password')).toHaveAccessibleDescription(
      'Use at least 8 characters.',
    );
  });
});
