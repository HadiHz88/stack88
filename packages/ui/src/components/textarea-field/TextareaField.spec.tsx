import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { TextareaField } from './TextareaField.js';

describe('TextareaField', () => {
  it('labels a textarea, forwards its ref and reports typing', async () => {
    const user = userEvent.setup();
    const textareaRef = createRef<HTMLTextAreaElement>();
    const onChange = vi.fn<() => void>();
    render(<TextareaField label="Body" name="body" onChange={onChange} ref={textareaRef} />);

    const textarea = screen.getByLabelText('Body');
    await user.type(textarea, 'One{Enter}Two');

    expect(textarea).toHaveValue('One\nTwo');
    expect(textareaRef.current).toBe(textarea);
    expect(onChange).toHaveBeenCalled();
    expect(textarea).not.toHaveAttribute('aria-invalid');
  });

  it('marks the textarea invalid and shows the error', () => {
    render(<TextareaField error="Too long" label="Body" />);

    expect(screen.getByLabelText('Body')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Too long')).toBeInTheDocument();
  });
});
