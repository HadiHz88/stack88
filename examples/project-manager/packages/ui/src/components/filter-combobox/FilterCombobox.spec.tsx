import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { ComboboxOption } from '../combobox/combobox.types.js';
import type { FilterComboboxProps } from './filter-combobox.types.js';
import { FilterCombobox } from './FilterCombobox.js';

const NEWS = { value: 'news', label: 'News' };
const GUIDES = { value: 'guides', label: 'Guides' };

const onValueChange = vi.fn<(value: ComboboxOption | null) => void>();

function Example({
  initial = null,
  ...props
}: Partial<FilterComboboxProps> & { initial?: ComboboxOption | null }) {
  const [value, setValue] = useState(initial);

  return (
    <FilterCombobox
      allLabel="All"
      emptyMessage="Nothing found"
      label="Topic"
      onValueChange={(next) => {
        onValueChange(next);
        setValue(next);
      }}
      options={[NEWS, GUIDES]}
      searchPlaceholder="Search topics"
      value={value}
      {...props}
    />
  );
}

function trigger() {
  return screen.getByRole('combobox', { name: 'Topic' });
}

describe('FilterCombobox', () => {
  it('opens on the search box, narrows while typing and shows the choice on the button', async () => {
    const user = userEvent.setup();
    const onSearchChange = vi.fn<(search: string) => void>();
    render(<Example onSearchChange={onSearchChange} />);

    await user.click(trigger());
    await user.keyboard('gui');

    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Guides']);
    expect(onSearchChange).toHaveBeenLastCalledWith('gui');

    await user.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith(GUIDES);
    expect(trigger()).toHaveTextContent('TopicGuides');
  });

  it('starts the next search empty', async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.click(trigger());
    await user.keyboard('gui{Enter}');
    await user.click(trigger());

    expect(await screen.findByLabelText('Search topics')).toHaveValue('');
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('clears the filter with the first option', async () => {
    const user = userEvent.setup();
    render(<Example initial={NEWS} />);

    await user.click(trigger());
    expect(await screen.findByRole('option', { name: 'News' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await user.click(screen.getByRole('option', { name: 'All' }));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(trigger()).toHaveTextContent('Topic');
  });

  it('shows a choice the options do not hold, and keeps it through Escape', async () => {
    const user = userEvent.setup();
    onValueChange.mockClear();
    render(<Example initial={NEWS} options={[GUIDES]} />);

    await user.click(trigger());
    await user.keyboard('{Escape}{Escape}{Escape}');

    expect(trigger()).toHaveTextContent('TopicNews');
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('says why the list is empty', async () => {
    const user = userEvent.setup();
    render(<Example />);

    await user.click(trigger());
    await user.keyboard('zzz');

    expect(await screen.findByText('Nothing found')).toBeInTheDocument();
  });
});
