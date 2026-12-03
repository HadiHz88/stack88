import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Button } from './Button.js';

describe('Button', () => {
  it('defaults to type="button" and handles click', async () => {
    const onClick = vi.fn<() => void>();
    const user = userEvent.setup();

    render(<Button onClick={onClick}>Save</Button>);

    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('type', 'button');

    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('disables interaction and sets aria-busy when loading', async () => {
    const onClick = vi.fn<() => void>();
    const user = userEvent.setup();

    render(
      <Button loading onClick={onClick}>
        Submitting
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Submitting' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');

    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('supports rendering as a custom element via render prop', () => {
    render(
      <Button
        nativeButton={false}
        render={(props) => (
          <a {...props} href="/sign-in">
            {props.children}
          </a>
        )}
      >
        Sign in
      </Button>,
    );

    const element = screen.getByRole('button', { name: 'Sign in' });
    expect(element.tagName).toBe('A');
    expect(element).toHaveAttribute('href', '/sign-in');
  });
});
