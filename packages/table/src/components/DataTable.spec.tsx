import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { TABLE_SEARCH_MAX_LENGTH } from '../model/table.constants.js';
import type { TableSearch } from '../model/table.types.js';
import { PeopleTable } from '../test/people-table.fixture.js';

function setup() {
  const onSearchChange = vi.fn<(patch: TableSearch) => void>();
  render(<PeopleTable onSearchChange={onSearchChange} />);

  return { user: userEvent.setup(), onSearchChange };
}

describe('DataTable', () => {
  it('pages through the server rows and writes the page to the search', async () => {
    const { user, onSearchChange } = setup();
    const pages = screen.getByRole('navigation', { name: 'Pages' });

    expect(pages).toHaveTextContent('1–20 of 45');
    expect(within(pages).getByRole('button', { name: 'Previous page' })).toBeDisabled();

    await user.click(within(pages).getByRole('button', { name: 'Next page' }));

    expect(onSearchChange).toHaveBeenLastCalledWith({ page: 2, pageSize: undefined });
    expect(pages).toHaveTextContent('21–40 of 45');
    expect(screen.getByRole('cell', { name: 'Person 21' })).toBeInTheDocument();
  });

  it('sorts from the header and announces the direction', async () => {
    const { user, onSearchChange } = setup();

    await user.click(screen.getByRole('button', { name: 'Name' }));

    expect(onSearchChange).toHaveBeenLastCalledWith({ sort: 'name', page: undefined });
    expect(screen.getByRole('columnheader', { name: 'Name' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    expect(screen.getByRole('columnheader', { name: 'Email' })).not.toHaveAttribute('aria-sort');
  });

  it('commits the search once typing pauses', async () => {
    const { user, onSearchChange } = setup();

    await user.type(screen.getByRole('searchbox', { name: 'Search people' }), 'Person 4');

    await waitFor(() =>
      expect(onSearchChange).toHaveBeenCalledWith({ q: 'Person 4', page: undefined }),
    );
    expect(onSearchChange).toHaveBeenCalledOnce();
    expect(screen.getByRole('navigation', { name: 'Pages' })).toHaveTextContent('1–7 of 7');
  });

  it('keeps a space typed before the pause', async () => {
    const { user, onSearchChange } = setup();
    const searchbox = screen.getByRole('searchbox', { name: 'Search people' });

    await user.type(searchbox, 'Person ');
    await waitFor(() =>
      expect(onSearchChange).toHaveBeenCalledWith({ q: 'Person', page: undefined }),
    );

    expect(searchbox).toHaveValue('Person ');

    await user.type(searchbox, '4');

    await waitFor(() =>
      expect(onSearchChange).toHaveBeenLastCalledWith({ q: 'Person 4', page: undefined }),
    );
    expect(onSearchChange).toHaveBeenCalledTimes(2);
  });

  it('stops the search at the longest one the URL keeps', async () => {
    const { user, onSearchChange } = setup();
    const searchbox = screen.getByRole('searchbox', { name: 'Search people' });

    await user.click(searchbox);
    await user.paste('a'.repeat(TABLE_SEARCH_MAX_LENGTH + 1));

    expect(searchbox).toHaveValue('a'.repeat(TABLE_SEARCH_MAX_LENGTH));
    await waitFor(() =>
      expect(onSearchChange).toHaveBeenCalledWith({
        q: 'a'.repeat(TABLE_SEARCH_MAX_LENGTH),
        page: undefined,
      }),
    );
  });

  it('selects the rows on the page and clears them on a new page', async () => {
    const { user } = setup();

    await user.click(screen.getByRole('checkbox', { name: 'Select all rows' }));

    expect(screen.getByText('20 selected')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Select Person 1' })).toBeChecked();

    await user.click(screen.getByRole('button', { name: 'Next page' }));

    expect(screen.queryByText(/selected$/)).not.toBeInTheDocument();
  });
});
