import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';

import { FormField } from './FormField.js';

describe('FormField', () => {
  it('associates the label with the input and forwards refs', () => {
    const inputRef = createRef<HTMLInputElement>();

    render(<FormField label="Email" name="email" ref={inputRef} type="email" />);

    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('type', 'email');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(inputRef.current).toBe(input);
  });

  it('marks the input invalid and renders the error message when error is set', () => {
    render(<FormField error="Invalid email" label="Email" name="email" type="email" />);

    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Invalid email')).toBeInTheDocument();
  });
});
