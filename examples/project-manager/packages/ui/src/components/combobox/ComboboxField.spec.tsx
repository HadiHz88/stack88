import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { ComboboxFieldProps, ComboboxOption } from './combobox.types.js';
import { ComboboxField } from './ComboboxField.js';

const NEWS = { value: 'news', label: 'News' };
const GUIDES = { value: 'guides', label: 'Guides' };
const DESIGN = { value: 'design', label: 'Design' };

const onSubmit = vi.fn<() => void>();

function Example({
  initial = [],
  ...props
}: Partial<ComboboxFieldProps> & { initial?: ComboboxOption[] }) {
  const [value, setValue] = useState(initial);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <ComboboxField
        emptyMessage="Nothing found"
        label="Topics"
        onValueChange={setValue}
        options={[NEWS, GUIDES, DESIGN]}
        removeLabel={(label) => `Remove ${label}`}
        value={value}
        {...props}
      />
      <button type="submit">Save</button>
    </form>
  );
}

function input() {
  return screen.getByRole('combobox', { name: 'Topics' });
}

describe('ComboboxField', () => {
  it('narrows the options while typing, picks with Enter and reports the search', async () => {
    const user = userEvent.setup();
    const onSearchChange = vi.fn<(search: string) => void>();
    render(<Example onSearchChange={onSearchChange} />);

    await user.type(input(), 'gui');
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Guides']);
    expect(onSearchChange).toHaveBeenLastCalledWith('gui');

    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: 'Remove Guides' })).toBeInTheDocument();
    expect(input()).toHaveValue('');
    expect(onSearchChange).toHaveBeenLastCalledWith('');
  });

  it('keeps a choice the options no longer list, until it is removed', async () => {
    const user = userEvent.setup();
    render(<Example initial={[NEWS]} options={[GUIDES]} />);

    await user.click(screen.getByRole('button', { name: 'Remove News' }));

    expect(screen.queryByRole('button', { name: 'Remove News' })).not.toBeInTheDocument();
  });

  it('refuses new choices at the maximum and still lets one go', async () => {
    const user = userEvent.setup();
    render(<Example initial={[NEWS]} max={1} />);

    await user.click(input());

    expect(await screen.findByRole('option', { name: 'Guides' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(screen.getByRole('option', { name: 'News' })).not.toHaveAttribute('aria-disabled');
  });

  it('says why the list is empty', async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.type(input(), 'zzz');

    expect(await screen.findByText('Nothing found')).toBeInTheDocument();
  });

  it('does not submit the form with a search still typed in', async () => {
    const user = userEvent.setup();
    onSubmit.mockClear();
    render(<Example />);

    await user.type(input(), 'zzz{Enter}');

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('keeps the selection when Escape is pressed on a closed list', async () => {
    const user = userEvent.setup();
    render(<Example initial={[NEWS]} />);

    await user.click(input());
    await user.keyboard('{Escape}{Escape}{Escape}');

    expect(screen.getByRole('button', { name: 'Remove News' })).toBeInTheDocument();
  });

  it('marks the input invalid and shows the error', () => {
    render(<Example error="Pick one" />);

    expect(input()).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Pick one')).toBeInTheDocument();
  });
});
