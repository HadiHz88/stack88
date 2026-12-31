import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Pagination } from './Pagination.js';

describe('Pagination', () => {
  it('disables the edge it has reached and moves the other way', async () => {
    const user = userEvent.setup();
    const onNext = vi.fn<() => void>();
    render(
      <Pagination
        canNext
        canPrevious={false}
        label="Pages"
        nextLabel="Next page"
        onNext={onNext}
        onPrevious={vi.fn<() => void>()}
        previousLabel="Previous page"
        summary="1–20 of 42"
      />,
    );

    expect(screen.getByRole('navigation', { name: 'Pages' })).toHaveTextContent('1–20 of 42');
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Next page' }));

    expect(onNext).toHaveBeenCalledOnce();
  });
});
